# Upgrade guide

## Baseline 0.0.85

Use an explicit target version. A dependency on `^0.0.85` stays below 0.0.86.

Before migrating forms, check template event handlers and direct programmatic subscriptions.
In 0.0.85, VuiInput exposes input, change, focus, blur, click, keydown, keyup, keypress,
paste and cut outputs. VuiRadio emits a string through change. Template handlers can
also receive a bubbling native event of the same name. VuiCheckbox emits a boolean
through checkedChange. VuiInput reports strings even for number inputs.
These contracts will be reviewed before 0.1.0.
