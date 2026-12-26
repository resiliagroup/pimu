#include "radio.h"

#include <Arduino.h>
#include <BLEDevice.h>
#include <BLESecurity.h>
#include <BLEServer.h>
#include <host/ble_hs.h>
#include <host/ble_store.h>

namespace {

constexpr const char* SERVICE = "dfb6967c-4d9c-4061-bffe-efa96458b87b";
constexpr const char* PRACTICE = "80dffa13-69ee-4d22-999b-fffe95939fbc";
constexpr uint16_t NOBODY = 0xFFFF;

// Bluetooth calls arrive on another task; loop() picks the results up here.
portMUX_TYPE lock = portMUX_INITIALIZER_UNLOCKED;
pimu::Sync inbox;
bool inboxFull = false, codeChanged = false;
uint32_t code = pimu::kNoCode;
volatile uint16_t peer = NOBODY;
volatile bool listening = false;

void setCode(uint32_t value) {
  portENTER_CRITICAL(&lock);
  codeChanged = codeChanged || code != value;
  code = value;
  portEXIT_CRITICAL(&lock);
}

struct ServerEvents : BLEServerCallbacks {
  void onConnect(BLEServer*, ble_gap_conn_desc* desc) override { peer = desc->conn_handle; }
  void onDisconnect(BLEServer*, ble_gap_conn_desc*) override {
    peer = NOBODY;
    setCode(pimu::kNoCode);
    if (listening) BLEDevice::startAdvertising();
  }
};

struct SecurityEvents : BLESecurityCallbacks {
  void onPassKeyNotify(uint32_t value) override { setCode(value); }
  void onAuthenticationComplete(ble_gap_conn_desc*) override { setCode(pimu::kNoCode); }
};

struct PracticeEvents : BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic* c) override {
    pimu::Sync s;
    if (!pimu::parseSync(reinterpret_cast<const char*>(c->getData()), c->getLength(), s)) return;
    portENTER_CRITICAL(&lock);
    inbox = s;
    inboxFull = true;
    portEXIT_CRITICAL(&lock);
  }
};

}  // namespace

void radio::begin() {
  BLEDevice::init("Pimuko");
  BLEDevice::setSecurityCallbacks(new SecurityEvents());

  // The stone shows a fresh six-digit code; the phone types it. Bonded, with
  // protection against someone in between.
  BLESecurity::setCapability(ESP_IO_CAP_OUT);
  BLESecurity::setAuthenticationMode(true, true, true);
  BLESecurity::setPassKey(false);   // random; without this the library uses 123456
  BLESecurity::regenPassKeyOnConnect(true);

  BLEServer* server = BLEDevice::createServer();
  server->setCallbacks(new ServerEvents());
  BLEService* service = server->createService(SERVICE);
  BLECharacteristic* practice = service->createCharacteristic(
      PRACTICE, BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_ENC | BLECharacteristic::PROPERTY_WRITE_AUTHEN);
  practice->setCallbacks(new PracticeEvents());
  service->start();
  BLEDevice::getAdvertising()->addServiceUUID(SERVICE);
  BLEDevice::getAdvertising()->setScanResponse(true);
}

void radio::listen(bool on) {
  if (on == listening) return;
  listening = on;
  if (on && peer == NOBODY) BLEDevice::startAdvertising();
  if (!on) BLEDevice::stopAdvertising();
}

bool radio::take(pimu::Sync& out) {
  portENTER_CRITICAL(&lock);
  const bool full = inboxFull;
  if (full) out = inbox;
  inboxFull = false;
  portEXIT_CRITICAL(&lock);
  return full;
}

bool radio::takePairingCode(uint32_t& out) {
  portENTER_CRITICAL(&lock);
  const bool changed = codeChanged;
  out = code;
  codeChanged = false;
  portEXIT_CRITICAL(&lock);
  return changed;
}

void radio::forget() {
  ble_store_clear();
  if (peer != NOBODY) ble_gap_terminate(peer, BLE_ERR_REM_USER_CONN_TERM);
}
