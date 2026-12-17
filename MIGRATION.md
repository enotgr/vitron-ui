# Upgrade guide

## 0.0.87

Floating labels now rest inside empty, unfocused text fields. Keep space above the input for focus and filled values. Static labels are unchanged.

The progress indicator keeps the same inputs and timing.
For value changes use FormControl.valueChanges. Avoid side effects in template listeners
that share a name with a bubbling native event until the event migration in 0.1.0.

## 0.0.86

Keep using id or [id] on VuiInput, VuiCheckbox and VuiRadio. Each ID now exists only
on the inner native control. If you styled the wrapper with an ID selector, use a
class on the component instead. No inputs, outputs or form value types changed.

## Baseline 0.0.85

Use an explicit target version. A dependency on `^0.0.85` stays below 0.0.86.

Before migrating forms, check template event handlers and direct programmatic subscriptions.
In 0.0.85, VuiInput exposes input, change, focus, blur, click, keydown, keyup, keypress,
paste and cut outputs. VuiRadio emits a string through change. Template handlers can
also receive a bubbling native event of the same name. VuiCheckbox emits a boolean
through checkedChange. VuiInput reports strings even for number inputs.
These contracts will be reviewed before 0.1.0.
