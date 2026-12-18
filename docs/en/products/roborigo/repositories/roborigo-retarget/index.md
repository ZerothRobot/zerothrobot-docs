---
roborigo_product: true
title: roborigo-retarget
---

# RoboRigo motion retargeting pipeline

[Translated from Chinese · 45d7b4d4](https://github.com/ZerothRobot/roborigo-retarget/blob/45d7b4d433586505ed6199e1a5fc13a9599f3b05/README.md)

This pipeline retargets human BVH motion capture to the 21-DoF RoboRigo humanoid. It exports
50 Hz NPZ joint trajectories for AMP and Mimic training and includes standard evaluation metrics.

The retargeting engine uses [FRDV](https://github.com/DARoSLab/FRDV) (MIT).

## 1. Scope

Included in this repository

| Content | Location |
|---|---|
| Retargeting and postprocessing pipeline | `tools/` |
| CMU subset manifests, reference statistics and quality reports | `data/cmu/` |
| Robot configuration | `config/robot/roborigo.yaml` |
| Design, metrics and tool documentation | `docs/` |

Provided separately

| Content | Details |
|---|---|
| Motion data (`data/cmu/*/*.npz`) | Generate locally using Section 4 |
| Robot models (URDF, MJCF and meshes) | Maintained in a separate repository. See Section 3. |

## 2. Installation

```bash
python -m venv .venv
. .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install -r requirements.txt
pip install "frdv @ git+https://github.com/DARoSLab/FRDV.git"
```

`mujoco` requires a working GL context. Linux machines without a GPU can use `MUJOCO_GL=osmesa`.
Windows uses WGL.

## 3. Robot model

Obtain the model separately. Resolution checks `assets/URDF_v2.2` in the description repository first, then the specified MJCF.

```bash
# Option 1. Specify the MJCF directly
export ROBORIGO_MJCF=/path/to/roborigo.xml        # Windows: set ROBORIGO_MJCF=...

# Option 2. Specify the asset directory containing roborigo/mjcf/roborigo.xml
export ROBORIGO_ASSET_ROOT=/path/to/assets

# Option 3. Install the description package to supply asset paths
pip install "roborigo-description @ git+https://github.com/ZerothRobot/roborigo-description.git"
```

The resolved model is cached in `output/model/`, which is in `.gitignore`. The loader performs these operations.

- Converts `meshdir` to an absolute path.
- Verifies a floating base (`nq=28`).
- Uses mass, inertia and joint limits directly from the model without conversion.
- Converts URDF inputs to MJCF with a floating base.

See [docs/model-zh.md](https://github.com/ZerothRobot/roborigo-retarget/blob/45d7b4d433586505ed6199e1a5fc13a9599f3b05/docs/model-zh.md).

## 4. Dataset

### 4.1 Size

`data/cmu/dataset.json` contains the reference build statistics.

| Pool | Clips | Frame rate | Frames | Duration | Median clip | Manifest |
|---|---:|---:|---:|---:|---:|---|
| Locomotion | 267 | 50 Hz | 192,050 | 1.067 h | 7.46 s | `data/cmu/manifests/locomotion_manifest.json` |
| Dance, stunts and interaction | 111 | 50 Hz | 66,462 | 0.369 h | 4.66 s | `data/cmu/manifests/stunt_manifest.json` |
| Total | 378 | 50 Hz | 258,512 | 1.436 h | — | — |

Subset selection

- The locomotion pool uses DeepMind `dm_control` subsets (`LOCOMOTION_SMALL` + `RUN_JUMP_TINY` + `GET_UP`).
- Dance, stunt and interaction clips use the official CMU subject categories.
- Only BVH sources are used.

### 4.2 Generation

Obtain the BVH release from the CMU Graphics Lab Motion Capture Database (<http://mocap.cs.cmu.edu/>).
Arrange the files under `<CMU_ROOT>/bvh/*.bvh`.

```bash
export CMU_ROOT=/path/to/cmu-mocap      # Windows: set CMU_ROOT=D:\cmu-mocap
```

```bash
# 1) Retarget using the supplied manifests
python tools/cmu_frdv.py --list data/cmu/manifests/locomotion_manifest.json --out out/loco_raw
python tools/cmu_frdv.py --list data/cmu/manifests/stunt_manifest.json      --out out/stunt_raw

# 2) Anchor each foot horizontally to its first contact frame throughout contact
python tools/contact_lock.py --src out/loco_raw --dst out/loco_lk --workers 8 --anchor first

# 3) Ground each frame using a three-frame sliding minimum
python tools/ground_lock.py out/loco_lk out/loco_final

# 4) Normalize frame rate
python tools/resample_fps.py out/loco_final data/cmu/locomotion --fps 50

# 5) Evaluate metrics
python tools/eval_standard.py data/cmu/locomotion --json out/eval_loco.json
```

Multiply CMU BVH values by 0.056444 to convert to meters (hip height approximately 17.9 → 1.01 m).

### 4.3 Output format

| Key | Shape | Description |
|---|---|---|
| `fps` | Scalar | 50 |
| `joint_pos` / `joint_vel` | (T, 21) | Joint angles and angular velocities |
| `body_pos_w` | (T, 12, 3) | World coordinates, with `base_link` at `[:,0,:]` |
| `body_quat_w` | (T, 12, 4) | wxyz |
| `body_lin_vel_w` / `body_ang_vel_w` | (T, 12, 3) | |
| `joint_names` / `body_names` | (21,) / (12,) | Ordered to match training `DOF` |

## 5. Metrics

Median values for the reference build follow the definitions in [docs/standard-metrics-eval-zh.md](https://github.com/ZerothRobot/roborigo-retarget/blob/45d7b4d433586505ed6199e1a5fc13a9599f3b05/docs/standard-metrics-eval-zh.md).

| Metric | Locomotion | Dance, stunts and interaction | Threshold |
|---|---:|---:|---:|
| Foot sliding (m/s) | 0.066 | 0.019 | ≤ 0.20 |
| Planted feet (sole ±2 mm) | 84.8% | 94.5% | ≥ 80% |
| Floor penetration (< −5 mm) | 0.0% | 0.0% | ≤ 1% |
| Joint limit violations | 0.0% | 0.0% | ≤ 0.5% |
| Self-collision | 0.8% | 0.7% | ≤ 2% |
| Joint acceleration p95 (rad/s²) | 28.8 | 39.2 | ≤ 400 |
| Root jerk p95 (m/s³) | 409 | 635 | ≤ 3000 |

## 6. Tools

All 19 scripts under `tools/` support `--help`.

| Group | Script | Purpose |
|---|---|---|
| Retargeting | `frdv_batch.py` | FRDV driver for general BVH datasets |
| | `cmu_frdv.py` | CMU BVH processing with automatic 50 Hz resampling |
| | `frdv_register.py` | Generate a robot configuration from MJCF with FRDV |
| | `robot_model.py` | Resolve model, mass and floating base |
| Subsets | `cmu_dmcontrol_subset.py` | Parse named dm_control subsets |
| | `cmu_subjects.py` | List subject categories and available local clip counts |
| | `cmu_subset.py` | Filter four pools by subject category |
| | `cmu_dsi_subset.py` | List dance, stunt and interaction candidates |
| | `cmu_common.py` | Resolve paths and write manifests |
| Postprocessing | `contact_lock.py` | Lock horizontal foot position during contact |
| | `ground_lock.py` | Ground each frame |
| | `resample_fps.py` | Normalize frame rate |
| Quality checks | `eval_standard.py` | Five standard metric groups |
| | `check_foot_pose.py` | Sole tilt, flat contact and sliding |
| | `measure_sole_exact.py` | Lowest sole mesh vertex |
| | `sweep_ground_params.py` | Sweep grounding window parameters |
| | `verify_repo.py` | Verify repository structure and data |
| Visualization | `video.py` | Write video with NVENC and x264 fallback |
| | `rebuild_master.py` | Combine clips and generate an overview |

## 7. Design notes

1. **Targets.** FRDV tracks positions with segment scaling via `scale.mode: limbs`.
   Four corners per foot (`foot_points`) help prevent floor penetration.
2. **Elbows.** Wrist targets in the robot configuration are offset 0.15 m along the forearm to create a lever arm
   and provide enough positional constraints for all four arm degrees of freedom.
3. **Contact and grounding.** Two postprocessing steps follow FRDV.
   `contact_lock` addresses horizontal contact position and `ground_lock` handles vertical placement.
4. **Thigh roll.** The MJCF uses ±0.22 rad, consistent with the collision geometry.

## 8. Directory structure

```
README.md  LICENSE  THIRD_PARTY_NOTICES.md  CONTRIBUTING.md
SECURITY.md  CITATION.cff  requirements.txt  .gitignore
config/robot/roborigo.yaml
data/cmu/
  locomotion/          Locomotion output (empty until generated)
  stunt/               Stunt output (empty until generated)
  manifests/           Subset manifests and reference quality reports
  dataset.json         Reference build statistics
  README.md            Data acquisition and generation
docs/                  Index and technical documentation
tools/                 Pipeline scripts
```

## 9. License and citations

- Repository code uses MIT. See [LICENSE](https://github.com/ZerothRobot/roborigo-retarget/blob/45d7b4d433586505ed6199e1a5fc13a9599f3b05/LICENSE).
- For third-party components and data, see [THIRD_PARTY_NOTICES.md](https://github.com/ZerothRobot/roborigo-retarget/blob/45d7b4d433586505ed6199e1a5fc13a9599f3b05/THIRD_PARTY_NOTICES.md).

```bibtex
@software{frdv,
  title  = {FRDV: Fast and Robust Retargeting with Dynamics Validation},
  author = {DARoSLab},
  url    = {https://github.com/DARoSLab/FRDV},
  note   = {MIT License}
}
```

CMU data citation: CMU Graphics Lab Motion Capture Database, <http://mocap.cs.cmu.edu/>.
