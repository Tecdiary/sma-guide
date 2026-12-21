# Clock In/Out — User Guide

How staff record their attendance in SMA, and how managers set it up and correct it.

There are three ways a punch can be recorded. All three write to the same attendance
record, so a day clocked in at the kiosk can be clocked out from the dashboard, and a
manager can correct either afterwards.

| Way in                 | Who uses it                        | Where                                                         |
| ---------------------- | ---------------------------------- | ------------------------------------------------------------- |
| **Dashboard card**     | Each employee, on their own device | Dashboard ▸ **Clock In/Out**                                  |
| **Today's Attendance** | Managers, on behalf of staff       | HR & Payroll ▸ **Today's Attendance**                         |
| **Attendance Kiosk**   | Everyone, on one shared device     | Its own link — see [attendance-kiosk.md](./attendance-kiosk) |

---

## Turning it on

**Settings ▸ Clock In/Out Settings.**

**Enable clock in/out** is the master switch. With it off, no punch can be recorded by any
of the three routes, and the rest of the page is hidden.

Underneath it:

| Setting                                      | What it does                                                            | Default |
| -------------------------------------------- | ----------------------------------------------------------------------- | ------- |
| **Staff can clock themselves in/out**        | Shows the clock in/out card on every employee's dashboard               | On      |
| **Enable shared kiosk**                      | Turns on the kiosk. See the kiosk guide                                 | Off     |
| **Require a PIN at the kiosk**               | Asks for the employee's PIN at the kiosk                                | On      |
| **Allow several clock in/out pairs a day**   | Staff can clock out for a break and back in again                       | Off     |
| **Longest shift (hours)**                    | How long after a clock in a punch still counts as its clock out         | 16      |
| **Allow managers to reopen a completed day** | Lets a manager clock someone out again after they have already finished | Off     |

### What is captured with each punch

Every punch records the time, which of the three routes it came from, the signed-in user
(when there was one) and the IP address it arrived from. These four are recorded by the
server and cannot be influenced by the person punching.

The rest is optional, and all of it is reported by the device rather than observed by the
server:

| Setting                                  | What it does                                                                                | Default |
| ---------------------------------------- | ------------------------------------------------------------------------------------------- | ------- |
| **Require location**                     | The browser must share its position, or the punch is refused                                | Off     |
| **Allowed distance from store (metres)** | Refuses a punch further than this from the store. `0` records the distance but never blocks | 0       |
| **Require a photo**                      | Takes a photo with the device camera and attaches it to the record                          | Off     |
| **Restrict by IP address**               | Only allows punches from the listed addresses                                               | Off     |
| **Allowed IP addresses**                 | One per line or comma separated. Ranges like `10.0.0.0/8` work. Empty means any address     | empty   |

These apply to a punch someone makes for themselves — the dashboard card and the kiosk. A
manager clocking staff in from Today's Attendance is not asked for a photo or a location and
is not checked against the IP allowlist, because they are standing at their own desk rather
than at the employee's: their camera, network and position all describe the wrong person.
The manager who made the punch is recorded against it either way, and named on the session's
details.

Three more things are worth knowing before you rely on these:

- **The camera and location need HTTPS.** Browsers refuse both on a plain `http://` address.
  A tablet opening the site by its LAN IP will not be able to take a photo or share a
  position. The kiosk tells the user this rather than failing silently.
- **The geofence needs store coordinates.** Set Latitude and Longitude on the store in
  Settings ▸ Stores. A store with no coordinates never blocks a punch, so turning on a
  radius does not accidentally lock out a store you forgot to fill in.
- **Location and photos are deterrents, not proof.** They are supplied by the device.
  Treat them as a strong hint that someone was where they say they were, not as evidence
  that would settle a dispute on its own.

### If the IP allowlist is not working

`Restrict by IP address` matches the address the server sees. If SMA runs behind a load
balancer, a CDN or a reverse proxy, every request looks like it came from that proxy, so
allowlisting the address you see would let everyone through. Ask whoever manages your server
to configure the trusted proxies before you rely on this setting.

---

## For staff: the dashboard card

Open the **Dashboard** and choose **Clock In/Out**. The card shows today's date, whether
you are currently clocked in, your times so far and how long you have been working.

The button does the next thing you need:

- **Clock In** — you have not started yet today.
- **Clock Out** — you are clocked in.
- **Done for today** — you have both times recorded. The button is disabled.

If the settings ask for a photo or your location, the browser prompts you the first time.
Allow it, or the punch cannot be recorded.

The card only appears for a login that is marked as an employee **and** has an employee
record in HR. If a staff member cannot see it, check both — Settings ▸ Users for the
employee flag, and HR & Payroll ▸ Employees for their record.

**How many times you can punch depends on one setting.**

By default a day holds a single pair of times: clock in when you arrive, out when you leave.
Once both are recorded the day is closed, and only a manager can reopen it or correct the
times.

With **Allow several clock in/out pairs a day** switched on, you can clock out for a break and
back in again as often as the day needs. The card counts each pair as a session and adds them
up, so your hours are the time actually worked rather than the span from your first punch to
your last.

---

## For managers: Today's Attendance

**HR & Payroll ▸ Today's Attendance** is the whole roster for today on one screen, so you
can clock people in or out at the start of a shift without walking anyone through the app.

- The store picker at the top filters the list. Clearing it shows every store.
- Each row shows the employee, their in and out times, and today's status.
- The button on each row does the next thing for that person — **Clock In**, then
  **Clock Out**.
- The pencil, or clicking a time, opens the full attendance record, where you can correct
  the times, change the status, add overtime or leave a note.

### Breaks and split shifts

With **Allow several clock in/out pairs a day** on, a day can hold any number of sessions.
What this changes:

- **Hours worked is the sum of the sessions**, not the gap from the first punch to the last. A
  09:00–12:30 and 13:30–17:30 day is 7½ hours, not 8½.
- **The attendance record still shows one clock in and one clock out** — the first in and the
  last out of the day. Payroll, the monthly sheet and every report read exactly what they read
  before, so nothing downstream changes.
- **Lateness is judged on the first clock in** and early leaving on the last clock out, which is
  what a schedule is really describing.
- Each session keeps its own photo, IP address and location, so a mid-day punch is recorded as
  carefully as the first one.

Turning the setting off again deletes nothing. Days that already hold several sessions keep them
and keep their summed hours; new days go back to one pair.

> A day with several sessions takes its hours from those sessions, so changing the clock in and
> clock out on the attendance form will not change the total. Correct the sessions, or turn on
> **Manual Override** and set the hours yourself.

### Attendance Sessions

**HR & Payroll ▸ Attendance Sessions** lists every clock in/out pair on its own row — the
individual punches behind the attendance records, newest first. Filter by store, employee or
date from the funnel at the top right.

Select a row to see how that punch was recorded:

- **Source** — the dashboard card, the kiosk or Today's Attendance.
- **Recorded by** — the manager who made the punch, when it was made on the employee's
  behalf from Today's Attendance. A punch someone made for themselves does not name anybody,
  because that is always the employee on the record.
- **IP address** — where the punch arrived from.
- **Location** — the coordinates the device reported, linked to a map, with the distance from
  the store and the reading's accuracy.
- **Photo** — the selfie taken with that punch, if photos are turned on. Each punch keeps its
  own, so a day with several sessions has a face against every one.
- **Recorded at** — the server's timestamp for the punch.

A camera icon on a row means that session has a photo. A session still running shows
**In Progress** instead of a clock out. A punch made on somebody's behalf is badged with the
name of the person who made it, so a manager's correction never looks like the employee's own
punch.

The time, source and IP address are observed by the server. The location and the photo are
reported by the device, so the page says so: treat them as a strong hint rather than proof.

The list is read-only, and it needs `read-attendances`. Corrections are still made on the
attendance record itself.

### Night shifts and shifts that run past midnight

A shift that starts one evening and ends the next morning is recorded on **the day it
started**. Clock in at 21:00 on Monday and out at 06:00 on Tuesday, and Monday's record shows
21:00 to 06:00 and nine hours worked. Tuesday stays empty until the employee comes in again.

This needs nothing turned on. It works from the dashboard card, the kiosk and Today's
Attendance, with one pair a day or with several.

While a shift is still running, the card and the kiosk show **the day it started** rather than
today, badged **Yesterday's shift**, and the button offers **Clock Out**. The next punch closes
that shift instead of opening a new one.

**Longest shift (hours)** is what separates a night shift from a forgotten clock out. Inside
the window, a punch closes the shift that is still running. Past it, that clock in is left
alone for a manager to correct and the punch starts a fresh day. The default of 16 hours is
longer than any ordinary shift and short of the 24 that would make "which day did this end on"
ambiguous.

> A clock in that was never closed does not disappear — it stays as a running session, which
> is easy to spot in Attendance Sessions, where it shows **In Progress**. Correct it on the
> attendance record.

### Statuses

**Present**, **Absent**, **Late**, **Half Day**, **Holiday** and **On Leave**. The status
is worked out for you from the employee's shift group and work schedule — lateness,
overtime and early leaving all come from the schedule attached to their shift group. An
employee with no shift group simply gets their hours recorded with no lateness judgment.

The edit form has a **Manual Override** toggle. Turn it on when you want your times and
status kept exactly as you entered them; left off, the record is recalculated from the
employee's schedule whenever it changes.

### Reopening a finished day

If someone clocks out by mistake, turn on **Allow managers to reopen a completed day** in
settings. The row's button then becomes **Reset** and records a new clock-out time over
the old one. This needs the `update-attendances` permission as well as the setting, and it
is off by default — leaving it off means a finished day can only be changed through the
edit form, which leaves a clearer trail.

### What a manager can and cannot do

Punching from this screen writes an attendance row for someone else, so it stays inside
the stores you are assigned to. If you are assigned to specific stores, you cannot punch an
employee of a store you do not hold, even if you can see them in a list.

---

## Permissions

| Permission           | Grants                                                     |
| -------------------- | ---------------------------------------------------------- |
| _(none)_             | The dashboard card, for any login with an employee record  |
| `read-attendances`   | Viewing Today's Attendance, the records and their sessions |
| `create-attendances` | Punching staff in and out from Today's Attendance          |
| `update-attendances` | Correcting records, and reopening a completed day          |
| `read-clock-kiosk`   | The Attendance Kiosk page, and reading its links           |
| `update-stores`      | Generating, regenerating and revoking kiosk links          |

The dashboard card deliberately needs no permission. It reads the employee from the signed-in
session and ignores any employee id sent with the request, so it can only ever punch the
person using it.

---

## Where the data goes

Punches become ordinary attendance records. They appear in **HR & Payroll ▸ Attendance**,
in the monthly sheet, and feed payroll exactly as attendance entered by hand does. A photo
taken with a punch is stored as a private attachment on the attendance record and needs
`read-attendances` to open — it is never served publicly.

---

## Troubleshooting

| Symptom                                            | Cause                                                                                                           |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| No Clock In/Out card on the dashboard              | The login is not marked as an employee, has no employee record, or **Staff can clock themselves in/out** is off |
| "Clock in/out is disabled"                         | The master switch is off                                                                                        |
| "Clock in/out is not allowed from this network"    | The IP allowlist is on and this address is not in it. See the proxy note above                                  |
| "Location is required" and the browser never asks  | The site is not on HTTPS, or location is blocked for this site in the browser                                   |
| "You are _n_ m from _store_"                       | The punch is outside the allowed distance. Check the store's coordinates are right                              |
| "A photo is required" and no camera opens          | Not on HTTPS, or camera access is blocked for this site                                                         |
| "_Name_ has already clocked out today"             | The day is complete. Reopen it, or correct the record from Today's Attendance                                   |
| A punch opened a new day instead of ending a shift | The clock in was longer ago than **Longest shift (hours)**, so it was read as a forgotten one                   |
