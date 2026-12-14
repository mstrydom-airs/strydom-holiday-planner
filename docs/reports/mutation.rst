Mutation testing
================

Workspace presentation helpers, 14 December 2026
-------------------------------------------------

An isolated Python 3.12 test copy ran the pinned mutmut 2.5.0 against
``trip_planner/services/workspace.py`` using ``tests/test_workspace.py``.
It detected 101 of 112 mutants (90.2%). The module exceeds the 70% target.
This is a focused result. It does not measure all legacy routes. Python
3.14 could not run this mutmut version because Pony fails to copy a counter.

Surviving cases
---------------

* Session token lifetime and the empty date fallback have the same visible
  result for the tested short sessions and date values.
* A changed date boundary is masked by the earlier in-progress branch.
* Packing source metadata and malformed parallel field lists are outside the
  tested visible item and tick assertions.
* An alternate JavaScript media type, internal response streaming mode,
  compression level, gzip timestamp and ETag handling can vary without
  changing the decoded bytes checked in the test.

The proxy regression test separately verifies that prefixed Home Assistant
responses keep their original encoding.
