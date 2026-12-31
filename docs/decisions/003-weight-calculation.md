# Decision 003 - Weight calculation

## Context
PackSmart must calculate and display item totals,
weight status and validation boundaries accurately.
All weights use kilograms, and item weights may be
entered with decimal points or commas.
JavaScript floating-point values can introduce small
rounding errors near the 80% and 100% status boundaries.

## Options
- Calculate directly with decimal numbers.
- Calculate using integer units of 0.01 kg.
- Store weights as strings and perform custom decimal arithmetic.

## Decision
Use integer units of 0.01 kg internally.
For example, 0.25 kg becomes 25 units and
0.80 kg becomes 80 units.
Use integer multiplication and addition for total weight,
with quantity included for every item whether packed or unpacked.
Convert units to kilograms only for display or user input.

## Reasons
JavaScript floating-point calculations can
produce small rounding errors.
Integer calculations make weight comparisons
more reliable, especially at status boundaries.
The 0.01 kg precision matches the input rule,
which accepts at most two decimal places.
Integer comparisons keep the 80% and 100%
rules exact without binary floating-point drift.

## Example
0.25 kg is stored as 25 units.
0.80 kg is stored as 80 units.
The total is 105 units, displayed as 1.05 kg.
For a 20 kg limit, 1600 units is exactly 80%
and 2000 units is exactly 100%.

## Trade-offs
Weights must be converted when entering
and displaying values.
The storage format must keep weights in units
or a clearly validated value that can be converted safely.
Other calculations and UI text must not reintroduce
floating-point comparisons after validation.

## Risks
- Inconsistent conversion can cause a displayed total
  or status to differ from the stored value.
- Values with more than two decimal places must be
  rejected before conversion, not silently rounded.
- Comma input must be normalized carefully before
  conversion to integer units.
- A weight limit of zero or an invalid limit must
  be rejected so percentage calculations cannot divide by zero.
- Large quantities may increase total units, so the
  implementation should remain within JavaScript's
  safe integer range for all valid inputs.
- Stored corrupted values must be validated before
  conversion or totals can become invalid.

## Verification
Test normal calculations, empty lists, exact weight
boundaries, values immediately below and above boundaries,
display rounding and input-validation boundaries.
Include sample items, quantities and packed/unpacked items,
and verify that progress remains based on entries rather
than quantities.