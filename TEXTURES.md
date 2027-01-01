# Terrain materials

The game uses the following Poly Haven CC0 assets. The offline texture pack stores the original 1K diffuse JPEGs as data URLs so that the game can open directly from disk.

| Material | Asset | Creator |
| --- | --- | --- |
| Grass detail | [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) | Rob Tuytel |
| Grass | [Grass Path 3](https://polyhaven.com/a/grass_path_3) | Poly Haven |
| Vehicle tracks | [Grass Path 2](https://polyhaven.com/a/grass_path_2) | Rob Tuytel |
| Tree trunks | [Bark Brown 01](https://polyhaven.com/a/bark_brown_01) | Poly Haven |
| Timber | [Weathered Planks](https://polyhaven.com/a/weathered_planks) | Dimitrios Savva, photography, and Dario Barresi, processing |
| Ground detail | [Forest Ground 04](https://polyhaven.com/a/forest_ground_04) | Poly Haven |

The game adds material tints, bump shading and procedural vegetation. All textures are bundled for offline use. No asset server or API key is needed while playing.

## Model materials

The following [Poly Haven CC0 materials](https://polyhaven.com/license) are bundled in materials.js. The game uses 512 or 768 pixel WebP versions of the 1K diffuse maps, with tint and relief adjusted in the renderer. No runtime downloads are required.

| Surface | Asset | Creator |
| --- | --- | --- |
| Canvas and jackets | [Rough Linen](https://polyhaven.com/a/rough_linen) | colormass, Rico Cilliers |
| Workwear | [Denim Fabric 04](https://polyhaven.com/a/denim_fabric_04) | colormass, Rico Cilliers |
| Packs and footwear | [Brown Leather](https://polyhaven.com/a/brown_leather) | Rob Tuytel |
| Vehicles and fittings | [Metal Plate 02](https://polyhaven.com/a/metal_plate_02) | Rob Tuytel |
| Roofing | [Worn Corrugated Iron](https://polyhaven.com/a/worn_corrugated_iron) | Jenelle van Heerden, Dimitrios Savva |
| Cabin and shop panels | [Japanese Cedar Planks](https://polyhaven.com/a/japanese_cedar_planks) | Charlotte Baglioni, Rico Cilliers |
| Garage and display bays | [Brushed Concrete](https://polyhaven.com/a/brushed_concrete) | Dario Barresi, Dimitrios Savva |
| Foundations | [Rock Wall 06](https://polyhaven.com/a/rock_wall_06) | Dario Barresi, Dimitrios Savva |

Wildlife retains generated hide and feather detailing. Fish scales and reflective color bands are shaded in the game.

## Foliage and relief

The two offline WebP atlases in foliage.js use these [Poly Haven CC0 assets](https://polyhaven.com/license). The game ships rendered cutouts and texture composites. The source meshes stay out of the runtime.

- Tree profiles from [Tree Small 02](https://polyhaven.com/a/tree_small_02) and [Island Tree 01](https://polyhaven.com/a/island_tree_01).
- Understory from [Shrub 01](https://polyhaven.com/a/shrub_01), [Shrub 02](https://polyhaven.com/a/shrub_02), [Shrub 03](https://polyhaven.com/a/shrub_03), [Shrub 04](https://polyhaven.com/a/shrub_04) and [Fern 02](https://polyhaven.com/a/fern_02).
- Ground cover from [Grass Medium 01](https://polyhaven.com/a/grass_medium_01), [Grass Bermuda 01](https://polyhaven.com/a/grass_bermuda_01), [Dandelion 01](https://polyhaven.com/a/dandelion_01), [Weed Plant 02](https://polyhaven.com/a/weed_plant_02) and [Flower Gazania](https://polyhaven.com/a/flower_gazania).
- Soil relief stores matching Grass Path 3, Forest Ground 04 and Aerial Grass Rock displacement maps in red, green and blue. The shader uses these for lighting. Larger rocks use separate geometry.

## Close tree and ground assets

The offline pack includes simplified trunk meshes and foliage placement derived from the CC0 Tree Small 02 and Island Tree 01 models linked above. The leaf spray uses Tree Small 02 leaf textures. The ground shader combines the existing rock and soil surfaces with [Leafy Grass](https://polyhaven.com/a/leafy_grass), [Sparse Grass](https://polyhaven.com/a/sparse_grass) and [Leaves Forest Ground](https://polyhaven.com/a/leaves_forest_ground) from Poly Haven under CC0.
