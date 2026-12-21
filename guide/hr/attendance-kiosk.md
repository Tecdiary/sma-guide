# Attendance Kiosk — Administrator Guide

A shared device — a tablet by the door, a spare monitor in the back office — where staff
tap their name, enter their PIN and clock in or out. Nobody signs into SMA to use it.

This guide covers setting one up, running it day to day, and the security decisions behind
it. For the other two ways staff can record attendance, see [clock-in-out.md](./clock-in-out).

---

## How it works

The kiosk runs on **its own link**, one per store:

```
https://your-domain.com/kiosk/xY3k9...   ← a long, unguessable token
```

That link is the whole of its access. Anyone who opens it sees that one store's staff and
can clock them in or out, so it is treated like a password: it is shown only to people who
can manage it, it is never indexed by search engines, and you can revoke it at any time.

Two things protect a punch:

|              | Proves                               | Held by      |
| ------------ | ------------------------------------ | ------------ |
| **The link** | _Which store this device belongs to_ | The device   |
| **The PIN**  | _Which employee is standing at it_   | The employee |

The kiosk exists **only** on that link. The page at HR & Payroll ▸ Attendance Kiosk issues
and opens links; it does not clock anybody in, and neither does any other screen in the admin
area. This is deliberate — it means the roster and the PIN pad sit behind the store's link and
nowhere else, so there is one door to watch rather than two.

---

## Setting one up

### 1. Turn the feature on

**Settings ▸ Clock In/Out Settings** — switch on **Enable clock in/out**, then **Enable
shared kiosk**. Leave **Require a PIN at the kiosk** on.

> The PIN is mandatory on the public kiosk whatever this setting says. Turning it off only
> affects other kiosk use; a link with no PIN behind it would let anyone who found it clock
> the whole store in and out, so the kiosk refuses to work that way.

### 2. Give each employee a PIN

**HR & Payroll ▸ Employees**, edit an employee, fill in **Clock-in PIN**. Six to eight
digits.

- The PIN is stored hashed. Nobody — including you — can read it back afterwards. If
  someone forgets theirs, type a new one.
- Leaving the field blank on an edit keeps the existing PIN. It does not clear it.
- An employee with no PIN cannot be punched at the kiosk at all. They can still use the
  dashboard card, and a manager can still clock them in from Today's Attendance.
- PINs issued before this version may be four digits. They keep working until changed, but
  a six-digit PIN takes a hundred times longer to guess — worth reissuing.

Avoid `123456`, birthdays and staff numbers. Anyone standing near the kiosk can watch a PIN
being typed, and the roster is on screen.

### 3. Create the link

**HR & Payroll ▸ Attendance Kiosk.** Each store you work in has a card. Press **Generate**
and its link appears.

You can do the same from **Settings ▸ Stores** — edit a store and use the **Attendance
Kiosk Link** section. It is the same link either way.

### 4. Open it on the device

Press **Copy**, send the link to the tablet, and open it there. Or press **Open Kiosk** to
open it in a new tab on the machine you are using.

On the device itself:

- Add the page to the home screen or set it as the browser's start page.
- Turn on kiosk/guided-access mode if the tablet has one, so staff cannot browse away.
- Set the screen to stay awake.
- **Use the HTTPS address.** If you have turned on photos or location, the browser will
  refuse both on a plain `http://` address — including a LAN IP like `http://192.168.1.20`.

### 5. Try it

Tap a name, type that person's PIN, and check the confirmation banner names the right
person and the right direction. The punch should appear immediately in
**HR & Payroll ▸ Today's Attendance**.

---

## What staff see

A clock and today's date, the store name, and a card for every active employee of that
store — photo, name, today's times so far, and what the next tap will do.

1. They find their name, typing into the search box if the roster is long.
2. They tap their card.
3. They enter their PIN.
4. If the settings ask for it, the camera opens for a photo.
5. A green banner confirms: _"Sara clocked in at 09:03"_.

The card shows **Clock In**, then **Clock Out**, then **Done for today** once both times are
recorded — a finished card is disabled, so nobody can double-punch. Only a manager can reopen
a completed day.

If **Allow several clock in/out pairs a day** is on in the clock settings, there is no "done":
a card goes back to **Clock In** after each clock out, so staff can punch out for a break and
back in again. Cards with more than one pair show how many sessions the day holds. See
[clock-in-out.md](./clock-in-out) for what that changes about hours worked.

A card badged **Yesterday's shift** belongs to someone who clocked in the evening before and
has not clocked out yet. Their tap ends that shift, recorded against the day it started. See
[clock-in-out.md](./clock-in-out) for the window that decides this.

Staff whose login has been deactivated are not listed and cannot be punched, so someone who
has left does not stay on the board.

---

## Day-to-day administration

### Reading and sharing the link

The link lives in two places, each with its own permission:

| To                                                                | You need           |
| ----------------------------------------------------------------- | ------------------ |
| Open **HR & Payroll ▸ Attendance Kiosk** and read the links there | `read-clock-kiosk` |
| See the link on **Settings ▸ Stores**                             | `update-stores`    |
| Generate, regenerate or revoke a link                             | `update-stores`    |

Someone holding only `read-clock-kiosk` can read and open a link but sees no Generate or
Revoke buttons. Someone with read-only access to stores sees no kiosk links at all —
reading one is the same as being handed a key.

### Regenerating — the thing to do when a tablet goes missing

**Regenerate** issues a new link and the old one stops working immediately. This is how you
cut off a device you no longer control: a lost tablet, a shared link that reached the wrong
group chat, a member of staff who left with the URL.

It asks for confirmation first, because any device still using the old link will need the
new one. Plan a minute to walk round and reopen the page on each kiosk.

### Revoking

**Revoke** removes the link entirely. That store has no public kiosk until you generate a
new one. Use it when a kiosk is retired, or when you want everything shut off while you
work something out.

To stop _every_ kiosk at once, switch off **Enable shared kiosk** in settings. All links
return "not found" while it is off, and start working again when you switch it back on —
the tokens themselves are not lost.

### Several stores

Each store has its own link and its own kiosk. A link only ever shows and punches that one
store's staff; there is no way to reach another store's roster from it. Staff who move
between branches need to use the kiosk of whichever branch they are working at, or the
dashboard card.

If you are assigned to specific stores, the Attendance Kiosk page lists only those. You
cannot read or issue a link for a store you do not hold.

---

## What gets recorded

Every kiosk punch writes an ordinary attendance record — the same record the dashboard card
and Today's Attendance write to, and the same one payroll reads.

Alongside the time, each punch stores:

- **Source** — `public-kiosk` for the shared device, so you can tell kiosk punches apart
  from dashboard and manager punches later.
- **IP address** — where the punch came from.
- **Reported location** — the device's coordinates and its distance from the store, if
  location is turned on.
- **Photo** — attached to the attendance record, if photos are turned on. It is private and
  needs `read-attendances` to open.

Every punch is listed on its own row under **HR & Payroll ▸ Attendance Sessions**, where
selecting a row shows all of the above for that one punch.

The time, source and IP are observed by the server. The location and the photo come from
the device, and are stored as _reported_ for that reason. Treat them as a deterrent and a
useful hint, not as proof — a determined person with the link can send whatever coordinates
they like. The PIN is what actually establishes who punched.

---

## Security

A public URL that records attendance is a real thing to think about. What protects it:

**The link is unguessable.** A 48-character random token. There is no way to find one by
trying, and no page anywhere lists tokens for stores you do not hold.

**A wrong token, a revoked token or an inactive store all return "not found."** Somebody
poking at the URL learns nothing about which links exist.

**The PIN cannot be switched off** on the public kiosk, whatever the settings say.

**PIN guessing is rate limited.** Wrong PINs are counted per employee and per device, over
both a short and a long window, so guessing is throttled whether someone hammers one name or
works down the roster. Enough wrong attempts and the kiosk stops accepting that PIN for a
while, even if the next one typed is correct — it clears on its own, no unlocking needed.

A correct PIN clears that employee's count, but not the device's, so a valid PIN cannot be
used to reset the limit between guesses. The error never says whether a PIN was wrong or
simply not set.

**The page is marked `noindex, nofollow`**, so a link that ends up somewhere public does not
turn up in search results.

**The token is never exposed.** It is hidden on the store record, so it cannot leak through
any of the places store details are sent to the browser, and only the finished link is shown
on the two screens that manage it.

### Deciding who gets the link

Treat `update-stores` as the permission that hands out kiosk keys, and `read-clock-kiosk` as
the permission to read one. Anyone holding either can open any kiosk for the stores they are
assigned to, which means seeing that store's roster — names, photos and today's times. Give
them to supervisors, not to everyone.

### Optional extra locks

If the kiosk sits on a fixed network, turn on **Restrict by IP address** in the clock
settings and list the site's address. The link then only works from the shop. If SMA runs
behind a load balancer or CDN, ask whoever manages your server to set it up first —
otherwise the address SMA sees is the proxy's, not the device's.

Turning on **Require a photo** gives every punch a face against it, which stops buddy-punching
far more effectively than a geofence does.

---

## Troubleshooting

| Symptom                                                | Cause and fix                                                                                                                                                                                             |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The link shows "not found"                             | **Enable shared kiosk** is off, the link was regenerated or revoked, or the store was deactivated                                                                                                         |
| No **Generate** button on the kiosk page               | The account lacks `update-stores`                                                                                                                                                                         |
| The Attendance Kiosk page is not in the menu           | `read-clock-kiosk` is missing, or **Enable shared kiosk** is off                                                                                                                                          |
| An employee is missing from the roster                 | They are not assigned to this store, or their login has been deactivated                                                                                                                                  |
| "Invalid PIN code!" for a PIN you just set             | Check you edited the right employee. The PIN field always reopens blank, so a blank field does not mean it failed to save — the hint under it reads "Leave blank to keep the current PIN" once one is set |
| "Too many attempts" for someone who typed it correctly | The device limit is in force after a run of wrong PINs. It clears within a minute; the hourly one within the hour                                                                                         |
| The camera never opens                                 | The kiosk is not on an HTTPS address, or camera access is blocked for the site in the browser                                                                                                             |
| "You are _n_ m from _store_" on every punch            | The store's coordinates are wrong or the allowed distance is too tight. Settings ▸ Stores ▸ Latitude and Longitude                                                                                        |
| A punch went to the wrong person                       | Anyone can tap any card; the PIN is what decides. Check that PINs are not shared, and consider turning on photos                                                                                          |
| The kiosk drifted to a different store                 | Each link is fixed to one store. A device showing the wrong store is open on the wrong link                                                                                                               |
