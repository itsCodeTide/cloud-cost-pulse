# ADR 0001: npm workspace migration

Status: accepted

Keep the existing Next app during a staged migration and place API, worker, contracts, engine, and database packages in npm workspaces. This preserves the current product and data formats while API groups and persistence move independently. A single cutover would make UI compatibility and tenant mapping failures harder to isolate.
