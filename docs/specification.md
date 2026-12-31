# PackSmart - Specification

## Purpose
PackSmart is a web application that helps travelers organize their luggage and stay within a weight limit.

## Target audience
Students and travelers who want to prepare their luggage efficiently.

## Strong point
An interactive suitcase visualization with animated weight and packing progress indicators.

## Required features
- Add, view, edit and delete packing items.
- Mark items as packed or unpacked.
- Set a luggage weight limit, which defaults to 20 kg.
- Display total luggage weight.
- Display packing progress.
- Save data using localStorage.
- Show and save sample items on the first visit.
- Validate all user input.
- Support mobile and desktop screens.
- Use kilograms for all weight values.

## Business rules

### Rule 1 - Total weight
Total weight is the sum of each item's weight multiplied by its quantity, including unpacked items.
Calculate weights internally in integer units of 0.01 kg to avoid floating-point errors.
Round the displayed total to two decimal places.

Example: 2 shirts of 0.3 kg and 1 pair of shoes of 1 kg result in 1.6 kg.

An empty list results in 0 kg and is given the safe status.

### Rule 2 - Weight status
- Below 80% of the limit: safe.
- From 80% through 100%: warning.
- Above 100%: overweight.

For a 20 kg limit, 15.99 kg is safe, 16 kg and 20 kg are warnings, and 20.01 kg is overweight.
An empty list is safe.

### Rule 3 - Packing progress
Packing progress is the percentage of list entries marked as packed.
Progress is based on entries, not item quantities.
Round the displayed percentage to the nearest whole percentage.

Example: 3 packed entries out of 4 equals 75%.

An empty list results in 0%.

## Input validation
- Trim item names and require 1 to 50 characters after trimming.
- Duplicate item names are allowed. Each item entry has a unique ID used to identify it.
- Item weight must be a decimal number from 0.01 kg to 50 kg.
- Quantity must be a whole number from 1 to 100.
- The luggage weight limit must be a decimal number from 0.01 kg to 100 kg.
- Accept decimal points and commas as decimal separators.
- Reject scientific notation and values with more than two decimal places.
- Weight and quantity values must not be silently rounded before validation.
- Invalid input must display a clear error message near the relevant field.
- Preserve form values after invalid input.
- Do not save or apply an invalid item or weight limit.

## Item behavior
- Users can edit the item name, weight, quantity and packed state.
- Updating a valid item property updates the totals, status and progress immediately.
- Save every valid change to localStorage, including additions, edits, packed-state changes, deletions and luggage limit changes.
- Confirm with the user before deleting an item.
- Do not use category filtering.

## First visit and localStorage
- On the first visit, create the following sample data and save it to localStorage:
  - T-shirt: 0.25 kg, quantity 3, packed.
  - Shoes: 0.8 kg, quantity 1, unpacked.
  - Trousers: 0.5 kg, quantity 2, packed.
  - Charger: 0.15 kg, quantity 1, unpacked.
- Use 20 kg as the default luggage weight limit on the first visit.
- If a user intentionally deletes all items, do not restore the sample items on later visits.
- If stored data is missing, load the sample data on the first visit.
- If stored data is corrupted or invalid, recover safely using the sample data and save the recovered data to localStorage.

## Optional features
- Reset the packing list.

## Out of scope
- User accounts.
- External APIs.
- Backend and database.
- Real personal data.

## Technical requirements
- Plain HTML, CSS and JavaScript with no external libraries.
- Separate business logic from the user interface.
- Automated business logic tests for normal cases, empty lists, exact boundaries, values immediately below and above boundaries, and rounding.
- Test the business rules as well as item-name, weight, quantity and weight-limit validation.
- Safe text rendering using textContent.
- Use Live Server for local development.
- Deploy using GitHub Pages.

## Responsive and accessibility requirements
- Test layouts at 360 px and 1440 px widths.
- Test in two browsers and on a real phone.
- Use accessible labels for form fields.
- Support keyboard navigation and visible keyboard focus.
- Show meaningful status text for weight status and packing progress in addition to visual indicators.
