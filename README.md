# Pakki Raseed

A prototype that warns people while a fake trading app scam is still running, by comparing money leaving their bank account with the market's own records.

![HTML](https://img.shields.io/badge/HTML-single%20file-1d2b64) ![JavaScript](https://img.shields.io/badge/JavaScript-no%20dependencies-1d2b64)

Entry for NISM Ideathon 2026 by Hemanth Chilakala and Tanmaya Kumar, Amrita Vishwa Vidyapeetham, Bengaluru.

![The alert after the second payment in the Hyderabad case](docs/screenshot.png)

## Overview

A fake trading app can show any profit. It cannot create a record in the market. In India a proper receipt is a *pakki raseed*, and this prototype asks for one on the customer's behalf.

- Watches for repeated, growing payments to new accounts that are not on SEBI's list.
- Asks a simulated market record desk whether matching demat credits, fund units or broker deposits exist.
- If nothing matches, shows the customer a slip: "Investment recorded in your name from these payments: ₹0".
- Lets the customer clear a false alarm for the named accounts only.
- Shows the alert in English and Hindi.

## How it works

```
 payment to a new payee
          |
          v
 1. on SEBI's list? ---- yes ----> stay silent
          | no
          v
 2. trigger rules met? -- no ----> stay silent
          | yes
          v
 3. matching market record? yes -> stay silent
          | no
          v
 4. alert the customer, pause the next payment to a new account
```

The rules in step 2, all needed:

| Rule | Value |
| --- | --- |
| Payments to new, unlisted accounts within 30 days | 2 or more |
| Total of those payments | ₹50,000 or more |
| Risk sign | Payments are growing, or an account is flagged as a mule |

A market record counts only if its amount is within 5% of a payment and it is dated within 3 days after it. An old SIP therefore cannot hide a scam.

## Project structure

```
pakki-raseed/
  index.html             the whole prototype: page, rule engine, demo customers
  tests/rules.test.js    rule checks, run with Node
  docs/screenshot.png    screenshot used in this file
```

## Quickstart

You need only a web browser. Node.js is needed only for the tests.

```bash
git clone https://github.com/Hemanth-Chilakala/pakki-raseed.git
cd pakki-raseed
```

Open `index.html` in a browser. There is nothing to install or build, and no configuration.

## Usage

Choose a customer, then press **Next payment**.

| Customer | What it shows |
| --- | --- |
| Case A: Hyderabad, 2026 | Reported case. Alert at the 2nd payment |
| Case B: Kochi, 2026 | Reported case. The victim used two banks, so the alert comes at the 3rd payment |
| Real SIP, also being scammed | An unrelated genuine record does not silence the alert |
| Listed broker | Silent |
| Unlisted payee, real shares | Rules trigger, matching records are found, silent |
| False alarm: home repair | Alert is wrong; one tap clears those accounts |

## Testing

```bash
node tests/rules.test.js
```

The 18 checks cover every demo customer, clearing, date and amount limits, and record matching. They test the rules, not real-world accuracy.

## Limits

- Market records are simulated. The prototype is not connected to any bank, depository or regulator.
- The rule values are proposals and have not been tuned on bank data.
- A single large payment, or shrinking payments to unflagged accounts, will not trigger an alert.
- One bank cannot see payments made from another bank.
- Cases A and B use payments itemised in news reports. Account labels, and the order of some payments in Case A, are assumed.
- The Hindi text has not been reviewed by a professional translator.

## Security and privacy

The page makes no network requests and stores nothing. It contains no victim names or account numbers. `.gitignore` blocks environment files, keys, databases and CSV exports.

## Sources for the two reported cases

- Case A: Hyderabad Mail, 20 February 2026
- Case B: Onmanorama, 10 December 2026

## Rights and use

This project is an entry for [NISM Ideathon 2026](https://www.nism.ac.in/ideathon/). Rights and use are governed by the Ideathon's terms and conditions. No separate open-source licence is granted.
