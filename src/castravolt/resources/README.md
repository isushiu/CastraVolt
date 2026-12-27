# Bundled study-state geometry

`study_states.geojson` is the Selangor and Kuala Lumpur subset of [geoBoundaries MYS ADM1](https://www.geoboundaries.org/api/current/gbOpen/MYS/ADM1/), boundary ID `MYS-ADM1-15666254`. Retrieved 27 October 2026. Geometry is unchanged; other state features were omitted. Original and subset SHA-256 values and the pinned source URL are in `study_states_source.json`.

Source: OpenStreetMap contributors / Wambacher, distributed through geoBoundaries. The source metadata specifies **Open Data Commons Open Database License 1.0**, not the generic license of another geoBoundaries release. This derived database is provided under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/); retain source attribution and license information when redistributing. [OpenStreetMap copyright and attribution](https://www.openstreetmap.org/copyright).

The dataset represents **2017** boundaries (built December 2023). It is a reproducible research boundary, not proof of current cadastral accuracy or urban land use. Exact boundary points and ambiguous overlaps are rejected. Putrajaya is outside the supported states. Any boundary replacement must update its manifest/version and geographic fixtures. No network download is required at application startup.


# Local facility snapshot

`poi_snapshot.json.gz` is an ODbL 1.0 derived database from the [Geofabrik Malaysia/Singapore/Brunei extract](https://download.geofabrik.de/asia/malaysia-singapore-brunei.html), containing public OpenStreetMap facilities for KL/Selangor plus a buffer. © OpenStreetMap contributors; extract by Geofabrik. Retain [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) and [OSM attribution](https://www.openstreetmap.org/copyright). The compressed data and source/snapshot hashes, geographic coverage and source timestamp ship together in poi_snapshot_manifest.json.

The derivation filters the eight documented provisional tag groups, resolves node positions and way/relation bounding-box centres, and clips representative points to the buffered coverage. It preserves OSM types, IDs and facility tags; metadata about OSM contributors is not included. This dataset is a snapshot and does not establish equivalence with the FYP's engineered training counts. See docs/LOCAL_POI_PLAN.md and docs/STAGE_5_IMPLEMENTATION.md.


# Site planning reference

`site_planning.json` (prepared 25 December 2026) feeds the existing-charger, area-demand and nearby-site cards. It is not a model input.

- `chargers`: 764 existing sites from [PLANMalaysia MEVnet](https://gisdev.planmalaysia.gov.my/server/rest/services/Hosted/MEVnet_EVCB/FeatureServer/0), plus later sites found in public charger listings (`source` tells them apart). `restricted` means residents or staff only; those are shown but not counted. Per-site evidence is in `data/mevnet_charger_update_dec2026.csv`. Some operators publish no list, so a missing record does not prove there is no charger.
- `proposed_sites`: 694 MEVnet proposed sites with a known type and no recorded charger within 500 m. MEVnet's own proposed numbers are left out; the website shows the model's estimate instead. Some site types were inferred, see `data/ML Data/README.md`.
- `areas`: the 33 parliament areas of Selangor and Kuala Lumpur with simplified [DOSM boundaries](https://github.com/dosm-malaysia/data-open). `estimated_evs` is **modelled** from state registrations, population, car ownership and income. It is not a JPJ count for the area. Method and sources: `data/area_ev_demand_2026.xlsx`.
