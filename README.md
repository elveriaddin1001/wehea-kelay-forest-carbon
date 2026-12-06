# Forest Loss & Carbon Emissions in the Wehea-Kelay Landscape (2001–2025)

A reproducible, cloud-only analysis of tree-cover loss, gross CO₂ emissions and their uncertainty in the
~532,000 ha Wehea-Kelay Essential Ecosystem Area (KEE), East Kalimantan, with a comparison of its two
district parts (Kutai Timur and Berau).

**Live app:** https://elveriaddin206.users.earthengine.app/view/wehea-kelay-forest-loss · **Tools:** Google Earth Engine, Python (Colab), QGIS

---

## Context
Wehea-Kelay is a mixed-use landscape in Kutai Timur and Berau. It contains Hutan Lindung Wehea, natural-forest
and plantation concessions, and oil palm estates, and it is managed collaboratively as an orangutan corridor KEE
(Atmoko et al., 2018). Most of the landscape lies outside formal conservation areas. Knowing where and how fast
forest is lost is therefore a baseline need for monitoring, evaluation and learning (MEL).

## Decision question
> How much tree cover has been lost since 2001, when and where was it concentrated, and what are the
> associated emissions?

## Data
| Dataset | Use |
|---|---|
| Hansen Global Forest Change v1.13 (2000–2025, 30 m) | Forest 2000 (canopy ≥ 30%), annual loss |
| GEDI L4B gridded aboveground biomass, Version 2 (1 km, Apr 2019–Aug 2021) | Biomass of never-cleared forest (emission factor) |
| FAO GAUL 2015 (level 2) | District split (Kutai Timur / Berau) |
| Landscape boundary | Re-digitized from Fig. 1 in Atmoko et al. (2018); see [docs/aoi_qc.md](docs/aoi_qc.md) |

## Method
1. **AOI:** georeferenced the published landscape map (4 graticule GCPs) and digitized the boundary in QGIS.
   The digitized area (533,172 ha) is within 0.2% of the published 532,143 ha.
2. **Loss:** annual stand-replacing loss on forest pixels (canopy ≥ 30% in 2000; 60% as a sensitivity
   check), summed for the landscape and each district part in Earth Engine
   (`gee/01_loss_carbon_by_zone.js`).
3. **Rates:** annual loss as a share of the forest remaining at the start of each year, compared across
   2001–2012 and 2013–2025.
4. **Emission factor:** mean GEDI AGB of 1 km cells that are mostly never-cleared forest, plus roots
   (R = 0.212 ± 0.077 SD, IPCC 2019 Refinement, tropical rainforest, Asia, natural, AGB > 125 t/ha) and
   carbon fraction 0.47 (0.44–0.49; IPCC 2006), converted to CO₂.
5. **Uncertainty:** IPCC Approach 1 error propagation (area × emission factor), cross-checked with a
   100,000-draw Monte Carlo (`notebooks/emissions_uncertainty.ipynb`). Inputs at 95%: biomass ±19% (GEDI
   per-cell SE), root factor (1 + R) ±12%, carbon fraction ±5%, loss area ±17% (omission rate of the Hansen
   loss map in the tropics, producer's accuracy 83.1%; Hansen et al., 2013).
6. **Communication:** an Earth Engine App with a year slider and per-zone charts (`gee/02_dashboard_app.js`).

## Results
| Indicator | Kutai Timur part | Berau part | Landscape |
|---|---|---|---|
| Area (ha) | 306,277 | 226,893 | 533,171 |
| Forest 2000, canopy ≥ 30% (ha) | 303,323 | 224,792 | 528,116 |
| Loss 2001–2025 (ha) | 29,491 | 13,962 | 43,453 |
| Loss as % of 2000 forest | 9.7% | 6.2% | 8.2% |
| Mean loss rate 2001–2012 (%/yr) | 0.15 | 0.21 | 0.17 |
| Mean loss rate 2013–2025 (%/yr) | 0.65 | 0.30 | 0.50 |
| GEDI AGB of never-cleared forest (Mg/ha, mean ± SD) | 322 ± 95 | 345 ± 80 | 334 ± 88 |
| Gross emissions (MtCO₂) | 19.8 | 10.1 | 30.3 |
| 95% CI, analytical (MtCO₂) | 14.0–25.7 | 7.2–13.0 | 21.5–39.1 |
| 95% interval, Monte Carlo (MtCO₂) | 14.3–26.1 | 7.4–13.2 | 22.1–39.8 |

- Loss peaked in **2014 (7,624 ha)**. The five years 2013–2017 account for **54%** of all loss since 2001
  (23,578 ha), and 79% of that pulse fell in the Kutai Timur part, concentrated along the south-eastern
  edge of the landscape.
- After 2018 loss dropped back but did not return to early-2000s levels: about 960 ha/yr in 2019–2025
  versus about 630 ha/yr in 2001–2010.
- Raising the forest threshold to 60% canopy changes total loss by only −1.5%, so the result is not
  sensitive to the forest definition.
- Gross emissions from stand-replacing loss are about **30 MtCO₂ (95% CI 21–39)**; the analytical and
  Monte Carlo intervals agree within 1 MtCO₂. Using the IPCC 2006 default R = 0.37 instead would give
  34.3 MtCO₂, and correcting the loss area for the map's omission/commission ratio (×1.047) would give
  31.7 MtCO₂; both fall inside the interval.

![Loss map](figures/loss_map.webp)
*Tree-cover loss 2001–2025 (yellow = early, red = recent) inside the landscape; white line = district
boundary. Basemap: Google Satellite via Earth Engine.*

![Loss by zone](figures/loss_by_zone.webp)

## Insight for decision-makers
- Loss is not spread evenly: one short period (2013–2017) and one edge of the landscape (the
  south-east, Kutai Timur side) drive most of it. Monitoring effort and partner dialogue get the most
  return there. The drivers of that pulse still need to be checked against concession, estate and land-use
  records before any attribution is made.
- The post-2018 rate is lower than the peak but higher than the early 2000s, so the trend is worth
  tracking annually rather than treating the problem as solved.
- Hansen maps stand-replacing loss. Most degradation from selective logging (skid trails, roads,
  landings) is not captured, so these figures leave out degradation emissions in production forests. Mapping logging infrastructure directly (e.g. RIL-C road and landing mapping) is the next
  step for that question.

## Limitations
- Loss ≠ illegal deforestation; it includes concession clearing, plantation harvest and natural disturbance.
- The Hansen time series is not fully consistent: loss for 2011–2012 was reprocessed, and from 2013 onward
  Landsat 8 and algorithm updates improved detection, including some sub-pixel disturbance such as
  selective logging (Global Forest Watch, n.d.). Part of the higher post-2012 loss may therefore reflect
  better detection rather than more clearing.
- Hutan Lindung Wehea is not in WDPA, so a protected vs. non-protected comparison needs its boundary to be
  digitized first. Any such comparison would be descriptive, not causal; a matching or
  difference-in-differences design would be needed to attribute impact.
- "Forest 2000" covers 99% of the AOI because Hansen counts all vegetation taller than 5 m; this is broader
  than the national land-cover classes (the book reports 87% forest in 2014).
- GEDI biomass is 1 km and observed in April 2019–August 2021, after most of the loss. The never-cleared forest mean
  (3,070 cells) is used as a proxy for pre-disturbance stock; if lost pixels were already logged, emissions
  are overestimated.
- Emissions are gross and committed (all biomass assumed emitted in the loss year); regrowth is excluded.
- The loss-area uncertainty uses the global tropical accuracy of the Hansen map (2000–2012 validation),
  not a local accuracy assessment; a stratified sample for this landscape (Olofsson et al., 2014) would
  replace it.
- The boundary is a re-digitization of a published map, not an official dataset; positional error ≈ 100 m
  (see QC notes).

## My role
Framed the decision question, georeferenced the published map and digitized the landscape boundary in QGIS,
set the analysis parameters (forest threshold, zones, emission and uncertainty factors), and reviewed and
interpreted the Earth Engine and Python outputs.

## Repository
```
gee/01_loss_carbon_by_zone.js       loss, forest and biomass per zone -> CSV
gee/02_dashboard_app.js             Earth Engine App (boundary embedded, runs without assets)
notebooks/emissions_uncertainty.ipynb  rates, emissions, uncertainty, figures
data/wehea_kelay_aoi.geojson        boundary (WGS84); convert to shapefile/CSV to upload as an Earth Engine table
data/wk_*.csv                       Earth Engine outputs used in the notebook
docs/aoi_qc.md                      boundary quality check
```

## References
- Atmoko, T., Rifqi, M.A., Mukhlisi, Muslim, T., Purnomo, & Ma'ruf, A. (2018). *Warisan Alam Wehea-Kelay*.
  FORDA Press, Bogor.
- Hansen, M.C. et al. (2013). High-resolution global maps of 21st-century forest cover change. *Science*
  342: 850–853. https://doi.org/10.1126/science.1244693
- Dubayah, R.O., Armston, J., Healey, S.P., Yang, Z., Patterson, P.L., Saarela, S., Stahl, G., Duncanson, L.,
  & Kellner, J.R. (2022). *GEDI L4B Gridded Aboveground Biomass Density, Version 2*. ORNL DAAC, Oak Ridge,
  Tennessee, USA. https://doi.org/10.3334/ORNLDAAC/2017
- Global Forest Watch (n.d.). Assessing trends in tree cover loss over 20 years of data.
  https://www.globalforestwatch.org/blog/data/tree-cover-loss-satellite-data-trend-analysis
- IPCC (2006). *Guidelines for National Greenhouse Gas Inventories*, Vol. 4, Ch. 4, Table 4.3.
- IPCC (2019). *2019 Refinement to the 2006 IPCC Guidelines*, Vol. 4, Ch. 4, Table 4.4 (Updated).
- Olofsson, P. et al. (2014). Good practices for estimating area and assessing accuracy of land change.
  *Remote Sensing of Environment* 148: 42–57. https://doi.org/10.1016/j.rse.2014.02.015
- FAO (2015). Global Administrative Unit Layers (GAUL), level 2.
