# Landscape boundary: quality check

**Source map:** Fig. 1, *Peta administratif kawasan Bentang Alam Wehea-Kelay* (Atmoko et al., 2018, p. 6).
**Digitized in:** QGIS, stored as WGS 84 / UTM 50N (EPSG:32650).

| Check | Result | Status |
|---|---|---|
| Geometry | 1 polygon, 1 ring, closed, no self-intersections | OK |
| Duplicate vertices | 2 zero-length segments (removed in the GeoJSON) | Fixed |
| Vertices / spacing | 688 vertices, median spacing ≈ 536 m | OK for landscape scale |
| Area (ellipsoidal) | 533,172 ha vs. published 532,143 ha (**+0.19%**) | OK (< ±5%) |
| Georeferencing | 4 GCPs at 116.5°/117.0° E × 1.5°/2.0° N; RMSE ≈ 1.4 px ≈ 95 m | OK |
| Coverage of GCPs | Only ~47% of the AOI lies inside the GCP extent; west (< 116.5° E) and south (< 1.5° N) are extrapolated | Caution |
| Independent point | Coordinates in the book (116°45'–116°47' E, 1°19'–1°21' N) fall inside or on the southern edge of the AOI | Consistent |
| Extent | 116.27–117.12° E, 1.23–2.03° N | — |
| Earth Engine check | Area 533,171 ha; intersects Kutai Timur and Berau (GAUL); no WDPA polygon inside (HL Wehea not listed) | OK |

**Recommended improvement:** add 2–4 more GCPs from graticule intersections at 116.5° E / 1.0° N and/or
recognisable river confluences in the west and south, then re-check that the RMSE stays below ~2 px.

**Use:** suitable for landscape-level statistics. Not suitable for boundary-level or legal claims.

![Boundary vs. control points](../figures/aoi_qc.webp)
