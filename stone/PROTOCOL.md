# How the practice reaches the stone

One Bluetooth LE message, one direction. The stone never sends the practice back.

| | |
|---|---|
| Name | `Pimuko` |
| Service | `dfb6967c-4d9c-4061-bffe-efa96458b87b` |
| Characteristic, write with response | `80dffa13-69ee-4d22-999b-fffe95939fbc` |

The stone can be found only while its screen is on. Writing needs a bonded,
encrypted link: at first contact the stone shows a random six-digit code and the
phone asks for it. Holding the crown for 4 seconds deletes all pairings.

## The message

```
v1;lang=tr;warmth=42;look=collar;done=jar,skip;min=615
```

UTF-8 text, at most 160 bytes, always the whole state.

| Field | Values |
|---|---|
| `v1` | Must come first |
| `lang` | `tr` or `en` |
| `warmth` | 0–9999 |
| `look` | `plain`, `collar`, `ring`, `visor`, `boat` |
| `done` | Today's actions, comma-separated: `jar`, `skip`, `bill`, `goal`. May be empty |
| `min` | Local minutes since midnight, 0–1439 |

Every field is required once, in any order after `v1`. Fields the stone does
not know are ignored. If anything else is wrong, or the look needs more warmth
than the message carries, the stone drops the whole message and keeps what it had.

The stage is not sent; the stone works it out from `warmth`. The stone has no
clock, so it uses `min` to clear Today at midnight. After a restart, Today
stays empty until the next message.
