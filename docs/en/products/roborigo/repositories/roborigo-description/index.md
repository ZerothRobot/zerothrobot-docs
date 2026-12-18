---
roborigo_product: true
title: roborigo-description
---

# roborigo-description

[Translated from Chinese · 68bc1a46](https://github.com/ZerothRobot/roborigo-description/blob/68bc1a46c20d91ee8f1775edf2371ad1fa1cef07/README.md)

**The authoritative source for the Roborigo robot description.**

This repository defines the geometry, kinematics and actuator parameters of the Roborigo humanoid.
`roborigo-retarget`, `roborigo-rl-mjlab`, `roborigo-rl-isaaclab`, `roborigo-deploy`
all use this description.

## Why this repository exists

All consumers share three reference definitions.

- **Joint order** maps each policy output to the intended joint.
- **Joint limits** keep poses allowed in training within the physical limits.
- **Actuator gains** help policies behave consistently in simulation and on hardware.

Diverging descriptions can cause a policy to work in simulation and behave differently on hardware.
These silent discrepancies are among the most expensive sim-to-real bugs to diagnose.

**When values disagree, use the values in this repository.**

## Robot specifications

| Item | Value |
|---|---|
| Degrees of freedom | **21** (12 legs + 1 torso + 8 arms) |
| Links | 22 (`base_link` + 21 moving links) |
| Joint types | Hinge joints throughout, with a floating base in MJCF |
| Model mass | 9.547509587 kg (sum of URDF link masses) |
| Measured mass | **Under 10 kg, approximately 9.89 kg, light enough to hold in one hand**. Wiring, fasteners and other physical parts account for the difference. |
| Actuators | 6 × 25 Nm for the legs and 15 × 10 Nm for the arms, waist, ankles, hip yaw and other joints. See the URDF. |
| Joint names | `<side>_<link>_<joint>`, e.g. `left_thigh_pitch_joint` |
| Asset formats | URDF (source), MJCF (MuJoCo), STL meshes |

### Motor mapping

| Module | Joints | Count |
|---|---|---:|
| 25 Nm | `left/right_thigh_pitch_joint`, `left/right_thigh_roll_joint`, `left/right_knee_joint` | 6 |
| 10 Nm | `thigh_yaw`, `ankle_pitch`, `ankle_roll`, `torso`, four joints on each arm | 15 |

The URDF sets `velocity` to `24 rad/s` for the 25 Nm joints and most 10 Nm joints, and to `12 rad/s` for the ankles.

### Degrees of freedom by body part

| Body part | Count | Joints |
|---|---|---|
| Left leg | 6 | `left_thigh_{pitch,roll,yaw}_joint`, `left_knee_joint`, `left_ankle_{pitch,roll}_joint` |
| Right leg | 6 | Same pattern with `right` |
| Torso | 1 | `torso_joint` |
| Left arm | 4 | `left_arm_{pitch,roll,yaw}_joint`, `left_elbow_pitch_joint` |
| Right arm | 4 | Same pattern with `right` |

### ⚠️ Important details

**Mirrored legs**

Joint limits and axes are **mirrored** across the legs. Read each side independently.

| Joint | Left | Right |
|---|---|---|
| `thigh_pitch` | `-1.5708 ~ 0.7854`, axis `[0, 1, 0]` | `-0.7854 ~ 1.5708`, axis `[0, -1, 0]` |
| `thigh_roll` | `-0.3491 ~ 0.7854`, axis `[1, 0, 0]` | `-0.7854 ~ 0.3491`, axis `[1, 0, 0]` |
| `knee` | `0 ~ 1.2217`, axis `[0, 1, 0]` | `-1.2217 ~ 0`, axis `[0, -1, 0]` |
| `ankle_pitch` | `-0.4363 ~ 0.4363`, axis `[0, 1, 0]` | `-0.4363 ~ 0.4363`, axis `[0, -1, 0]` |

**Use the limits and axes in `config/joints.yaml`.** Hard-coding symmetry will give incorrect parameters.
Arm yaw also varies by side. The left range is `-1.5708 ~ 0.7854` and the right range is `-0.7854 ~ 1.5708`.

## Directory structure

```
roborigo-description/
├── README.md
├── pyproject.toml
├── config/
│   ├── joints.yaml              # Joint order, limits, axes, initial pose and collision settings
│   ├── actuators.yaml           # Actuator gains, torque limits, armature and friction
│   └── imu.yaml                 # IMU mounting pose and sensor names
├── assets/roborigo/
│   ├── urdf/roborigo.urdf       # Source model with 22 links and 21 joints
│   ├── mjcf/roborigo.xml        # MuJoCo model generated from the URDF
│   ├── meshes/                  # 22 STL meshes
│   ├── evidence/                # CAD extraction and verification records
│   ├── tools/build_roborigo_mjcf.py
│   ├── manifest.json            # Hashes of sources, URDF, MJCF and meshes
│   ├── SHA256SUMS.txt           # Asset package checksums
│   ├── joint_mapping.csv
│   ├── preview.png
│   └── README.txt               # Delivery notes
└── src/roborigo_description/
    ├── __init__.py              # Public API
    ├── paths.py                 # Resolve asset paths
    ├── joints.py                # Load joint definitions
    ├── actuators.py             # Load actuator parameters
    └── imu.py                   # Load the IMU mounting definition
```

### Asset naming

- The `urdf` and `mjcf` files use the simple names `roborigo.urdf` and `roborigo.xml`, matching `ASSET_NAME` resolution in `paths.py`.
- USD files are omitted. Isaac Lab consumers convert `urdf/roborigo.urdf` locally.

### Generating MJCF

`assets/roborigo/tools/build_roborigo_mjcf.py` generates `mjcf/roborigo.xml` from the reference URDF.

- Keeps 22 links and 21 hinge joints and adds a floating base to `base_link`.
- Sets the root body at standing height `pos="0 0 0.368"`, placing the lowest foot point at `z = 0` with zero joint angles.
- Writes the `imu` site and the `imu_quat`, `imu_ang_vel`, `imu_lin_vel` and `imu_lin_acc` sensors.
- Writes 21 joint motors using the URDF `limit` values.
- Refreshes `manifest.json` and `SHA256SUMS.txt`.

```bash
python assets/roborigo/tools/build_roborigo_mjcf.py
```

### Initial pose

Training resets and hardware startup use `initial_state` from `config/joints.yaml`.
At these joint angles, `base_position` has a height of `0.3617` for floor contact. At zero joint angles with straight legs, the height is `0.3680`,
matching the root body `pos` in MJCF.

Both URDF and MJCF omit keyframes. The initial pose comes exclusively from `config/joints.yaml` via
`INITIAL_BASE_POSITION` and `INITIAL_JOINT_POSITIONS`.

### IMU definition

`config/imu.yaml` is the sole source for the mounting pose and sensor names.

| Item | Value |
|---|---|
| site | `imu` |
| Parent link | `base_link` |
| `pos` | `[0.00760964037396047, -0.00000738329555537154, 0.0345123249482792]` |
| `quat_wxyz` | `[1, 0, 0, 0]` (IMU aligned with `base_link`) |
| Update rate | 200 Hz |
| Sensors | `imu_ang_vel` / `imu_lin_vel` / `imu_lin_acc` |

The position follows the convention of using the URDF inertial origin of `base_link`. The actual sensor location still needs measurement.

### Contact parameters

- MJCF defaults to `condim=3` and `friction="1 0.005 0.0001"`.
- Consumers apply the `collision` settings in `config/joints.yaml` as load-time overrides.
  For example, `roborigo-rl-mjlab` reduces non-ankle geometry to `condim=1`. These settings are optional for the asset.

## Usage

### Installation

```bash
uv sync --extra dev

# Standalone installation without a lockfile
uv pip install -e .

# Recommended setup as a dependency
# In the consuming project's pyproject.toml
#   dependencies = ["roborigo-description"]
#   [tool.uv.sources]
#   roborigo-description = { path = "../roborigo-description", editable = true }
```

### Environment variables

| Variable | Purpose | Default |
|---|---|---|
| `ROBORIGO_ROBOT` | Asset directory name | `roborigo` |
| `ROBORIGO_ASSET_ROOT` | Asset root | Repository `assets/` |

Set these variables before `import roborigo_description`.

### Reading joint and actuator definitions

```python
from roborigo_description import (
    JOINT_NAMES, get_joint_limits, get_joint_axis,
    get_effort_limit, get_sim_effort_limit, get_velocity_limit,
    get_action_scale, get_gains,
)

print(len(JOINT_NAMES))                      # 21, fixed order
get_joint_limits("left_knee_joint")           # (0.0, 1.2217)
get_joint_axis("right_thigh_pitch_joint")     # [0.0, -1.0, 0.0]
get_effort_limit("left_knee_joint")           # 25.0
get_effort_limit("left_ankle_pitch_joint")    # 10.0
get_action_scale("left_knee_joint")           # 0.125
```

### Reading the IMU definition

```python
from roborigo_description import (
    IMU_SITE_NAME, IMU_MOUNT_POS, IMU_MOUNT_QUAT_WXYZ,
    IMU_QUATERNION_SENSOR, IMU_GYRO_SENSOR,
    IMU_VELOCIMETER_SENSOR, IMU_ACCELEROMETER_SENSOR,
)

IMU_SITE_NAME            # "imu"
IMU_MOUNT_POS            # URDF base_link inertial origin
IMU_QUATERNION_SENSOR    # "imu_quat"
```

### Asset paths and MuJoCo spec

```python
from roborigo_description import get_urdf_path, get_mjcf_path, get_mesh_dir, get_mjcf_spec

get_urdf_path()   # .../assets/roborigo/urdf/roborigo.urdf
get_mjcf_path()   # .../assets/roborigo/mjcf/roborigo.xml
get_mesh_dir()    # .../assets/roborigo/meshes

spec = get_mjcf_spec()   # mujoco.MjSpec with meshes injected
```

## Change process

Changes affect every consumer of this description.

1. Route all changes through `dev -> PR -> main`.
2. **Changing joint order is a breaking change.** Bump the minor version and list affected repositories in the PR.
3. Keep existing joint names stable.

## License

Apache License 2.0. See `THIRD_PARTY_NOTICES.md` in the main repository for third-party components.
