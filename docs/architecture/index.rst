Architecture
============

System architecture is captured here as Mermaid diagrams plus narrative.
See :doc:`../decisions/index` for the decisions behind each diagram.

C4 Context
----------

.. mermaid::

   flowchart LR
     User([Trip planner user])
     Browser[Browser]
     Flask[Flask app]
     DB[(SQLite\ntravel_hub.db)]

     User --> Browser --> Flask --> DB

Container view
--------------

.. mermaid::

   flowchart TB
     subgraph Flask app
       Routes[Blueprints / routes]
       Services[Services layer]
       Models[Models / DAO]
     end
     Routes --> Services --> Models --> DB[(SQLite)]

Trip navigation
---------------

The family list, search and saved bookmarks lead into one trip workspace.
Each edit submits a named group to the trip route. Opening another section
keeps edits in memory while the next save waits for the previous response.

Detailed holiday flow
---------------------

.. toctree::
   :maxdepth: 1

   ../diagrams/holiday-planning
