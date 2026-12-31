# Migrating to 4.0

This guide lists the breaking changes from 3.x and how to update your code. If you are upgrading from 2.x, follow [Migrating to 3.0](migrating-to-3.md) first.

## Multiline steps must end with the same style of dashed line

Tables within steps can now have [rows that span several lines](feature-files.md#multiline-table-rows), separated by dashed lines containing column separators, e.g. `----|----`. As a result, a multiline step that starts with a plain dashed line must also end with one.

**Who is affected:** anyone with a `.feature` file containing a multiline step that starts with a plain dashed line, but ends with one containing column separators:

```
Given some people
-------------
name   | age
Joe    | 23
-------|-----
Then Joe should be younger than John
```

In 3.x the second dashed line ended the step. In 4.0 it is part of the table, and so is every step after it, up to the next plain dashed line or the end of the scenario. Those steps will not run, and Yadda may not report an error, so check your feature files before upgrading.

**What to do:** end the step with a plain dashed line:

```
Given some people
-------------
name   | age
Joe    | 23
-------------
Then Joe should be younger than John
```

Multiline steps that start and end with the same style of dashed line are unaffected, as are example tables and markdown feature files.
