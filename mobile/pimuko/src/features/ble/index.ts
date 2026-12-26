import { usePimukoBle } from './useBle';
import type { PimukoBle } from './types';

/**
 * Entry point for the pet screen. BLE requires the native module, so this
 * only works in a dev-client/release build — not Expo Go.
 */
export const usePimukoDevice: () => PimukoBle = usePimukoBle;

export {
    PIMUKO_CHARACTERISTIC_UUID,
    PIMUKO_DEVICE_NAME,
    PIMUKO_SERVICE_UUID,
    PROVISIONING_CHAR_UUID,
} from './types';
export type {
    BleStatus,
    PimukoBle,
    PimukoState,
    WifiFailureCode,
    WifiResult,
} from './types';
export {
    getWifiCredentials,
    listSavedSsids,
    removeWifiCredentials,
    saveWifiCredentials,
} from './wifiCredentials';
export {
    autoSyncWifiToDevice,
    useWifiAutoSyncStore,
    type WifiAutoSyncResult,
} from './wifiAutoSync';
export {
    getExpoLocation,
    hasLocationPermission,
    requestLocationPermission,
} from './locationPermission';
export {
    isPairingRequiredError,
    writeWifiCredentialsToDevice,
    WifiProvisionTimeoutError,
} from './wifiProvision';
