---
title: HR & Payroll
outline: deep
---

# HR & Payroll

The **HR & Payroll** menu covers employees, work schedules, attendance, leave, payroll, statutory deductions and expense claims. Attendance feeds payroll directly: lateness, early leave, overtime and unpaid leave are worked out from the attendance records and included on each payslip.

## Setting up

Set things up in this order:

1. **Work Schedules**: when people are expected to work.
2. **Shift Groups**: which schedule a group of employees follows.
3. **Leave Types**: the kinds of leave employees can take.
4. **Payroll Deductions**: statutory and recurring deductions such as EPF, SOCSO, pension or social security.
5. **Employees**: link each employee to a user (optional), a shift group and their salary.
6. **Settings**: clock in/out options, payslip template and the employer contributions account.

### Work Schedules

A work schedule belongs to a store and defines:

- **Working Days**, **Start Time** and **End Time**
- **Grace Period (minutes)**: lateness inside the grace period is ignored
- **Early Leave Payroll Effect**: whether approved early leave reduces pay
- **Overtime Rules**: threshold (minutes after the end time before overtime counts), round to (minutes), rounding direction and **Rate Multiplier** (e.g. 1.5)
- **Lateness Penalty Tiers**: penalties by minutes late, e.g. 15–30 min late = fixed amount, over 30 min = half day. Minutes late are measured from the scheduled start time. With no tiers, lateness beyond the grace period is recorded but not penalised.

### Shift Groups

A shift group links employees to a work schedule. Employees with **No group** use manual attendance only.

### Employees

Each employee has:

- **User** (optional, needed for clocking in from the dashboard), **Employee No.**, **NRIC / Passport No.**, department, job title and hire date
- **Shift Group**
- **Basic Salary**, **Working Days/Month** (the pay-rate denominator, even with a shift group) and **Working Hours/Day**, or an hourly rate
- **Clock-in PIN**: 6–8 digits, used at the shared attendance kiosk
- **Payroll Deductions**: leave the rates blank to use the configured values, override them for this employee, or exclude a deduction

## Attendance

There are three ways attendance is recorded, all writing to the same daily record:

- **Clock in/out from the dashboard**: each employee sees a clock in/out card. See [Clock In/Out](./clock-in-out).
- **Shared kiosk**: one device where staff pick their name and enter their PIN. See [Attendance Kiosk](./attendance-kiosk).
- **Today's Attendance**: managers clock staff in and out on their behalf from one roster screen. See [Clock In/Out](./clock-in-out#for-managers-today-s-attendance).

Managers can also add or correct records under **HR & Payroll → Attendance**, and use **Import Excel** for bulk records.

Each attendance record shows clock in, clock out, worked hours, minutes late, minutes left early and overtime, all **calculated automatically from clock in/out** and the employee's schedule. Tick **Manual Override** to set them by hand.

- **Monthly Sheet**: an attendance calendar for one employee, month by month.
- **Attendance Sessions**: every clock in/out pair, with its source (dashboard, kiosk or manager), IP address, location, distance from the store and photo, when those are required.

## Leave

- **Leave Types**: name, **Days Per Year**, **Paid Leave** and **Carry Forward**.
- **Leaves**: employees (or managers) request leave for a period. Managers review and **Approve** or **Reject** it. Unpaid leave is deducted on the payroll. Leaves can be imported from Excel.
- **Early Leave Requests**: a request to leave before the end of the shift on a given day, with a reason. Leaving early is always recorded on the attendance. For approved requests, the work schedule's **Early Leave Payroll Effect** decides whether the time is deducted from pay.

## Payroll

### Payroll Deductions

**HR & Payroll → Payroll Deductions** holds the deductions applied to every payslip, e.g. EPF and SOCSO in Malaysia, CPF in Singapore, or social security and pension elsewhere. Each deduction has:

- **Calculation**: a percentage, a fixed amount, or **Wage Brackets**
- **Wage Base**: earned basic or gross salary
- **Wage Ceiling**: the highest wage the percentage applies to (empty for no limit)
- **Employee Rate (%) / Amount**: deducted from the employee's salary
- **Employer Rate (%) / Amount**: the employer's contribution, shown on the payslip but not deducted from the salary

With **Wage Brackets**, the contribution comes from the bracket the wage falls in (wage from, wage to, and employee/employer amounts or percentages). Leave **To** empty for no upper limit.

Active deductions apply to all employees unless excluded on the employee.

### Running a payroll

1. **HR & Payroll → Payroll → Add Payroll**.
2. Select the store and the period (**From Date** and **To Date**), then **Load Employees**.
3. Each employee gets a payslip with basic, worked hours, earned basic, allowances, overtime, unpaid leave, lateness, early leave and deductions, calculated from their attendance.
4. Adjust any payslip: add allowance or deduction items, change hours or overtime. Totals are recalculated when you save.
5. **Print Payslips** (or print one payslip) with the chosen payslip template.
6. **Mark as Paid** and pick the account. The total net salaries, plus employer contributions when an employer contributions account is set, are debited from your accounts. This can't be undone.

Payrolls move from **Draft** to **Processed** to **Paid**.

::: tip Pay by M-Pesa
In Kenya, **Pay by M-Pesa** sends each employee's net salary to their phone. The payroll is marked paid once M-Pesa confirms every salary. If payouts need a second approver, each payout waits for approval by another user first. See [M-Pesa](/guide/payments#m-pesa-kenya).
:::

### Claims & Benefits

Employees submit expense claims (travel, meals, medical) with an amount and description. Managers review and **Approve** or **Reject** each claim. An approved claim is debited from the selected account.

## Settings

**HR & Payroll → Settings**:

**Clock In/Out**

- **Enable clock in/out** and **Staff can clock themselves in/out** (shows the card on every employee's dashboard)
- **Enable shared kiosk** and **Require a PIN at the kiosk**
- **Allow several clock in/out pairs a day** (split shifts)
- **Allow managers to reopen a completed day**
- **Longest shift (hours)**: how long after a clock in a punch still counts as its clock out (default 16)
- **What is captured with each punch**: location (with an allowed distance from the store in metres), a photo, and IP address restriction (single IPs or ranges like `10.0.0.0/8`)

::: warning
Location and camera need a secure (HTTPS) connection in the browser. Distance checks need the store's coordinates, set on the store form.
:::

**Payroll**

- **Round worked & overtime hours on payroll**
- **Default payslip template** (can be switched in the print preview)
- **Employer contributions account**: debited with the employer contributions total when a payroll is paid
