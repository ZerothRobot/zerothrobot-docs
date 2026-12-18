---
roborigo_product: true
title: roborigo-rl-isaaclab
---

# roborigo-rl-isaaclab

[Translated from Chinese · 42520497](https://github.com/ZerothRobot/roborigo-rl-isaaclab/blob/425204974ff5aa5225e98ae1f27cec396cb2680a/README.md)

**Roborigo reinforcement learning backend B**, based on [Isaac Lab](https://github.com/isaac-sim/IsaacLab).

This repository defines training tasks and robot integration for Isaac Sim and Isaac Lab.
The framework is provided through the **Isaac Lab dependency**.

## Extension structure

The extension follows the structure of [Isaac Lab](https://github.com/isaac-sim/IsaacLab) and
[Isaac Lab Extension Template](https://github.com/isaac-sim/IsaacLabExtensionTemplate).
Local changes are documented individually in [`THIRD_PARTY_NOTICES.md`](https://github.com/ZerothRobot/roborigo-rl-isaaclab/blob/425204974ff5aa5225e98ae1f27cec396cb2680a/THIRD_PARTY_NOTICES.md).

Run all commands **inside this repository**. No shared workspace entry point is required.

## Relationship to `roborigo-rl-mjlab`

The two repositories provide **parallel backends**.

| | `roborigo-rl-mjlab` | `roborigo-rl-isaaclab` |
|---|---|---|
| Physics | MuJoCo-Warp | Isaac Sim / PhysX |
| Hardware | NVIDIA GPU (lower requirements) | NVIDIA GPU (higher requirements) |
| Startup overhead | Low | High (requires Isaac Sim runtime) |
| Ecosystem | MuJoCo | Isaac Lab |
| Training objectives | **Identical** (same robot and task types) | |

**Both backends target the same tasks using different simulators.** They use the same robot description,
reference motions and action scales, with `roborigo-description` as the reference.

> If trained policies differ substantially, **compare the robot descriptions**
> and check each against `roborigo-description` to find the discrepancy.

## Responsibilities

| In this repository | Maintained elsewhere |
|---|---|
| Isaac Lab extension and task registration | Isaac Lab source → upstream Isaac Lab |
| Environments, rewards, observations and termination | Robot model → `roborigo-description` |
| RSL-RL training entry point and policy export | Motion retargeting → `roborigo-retarget` |
| MuJoCo Sim2Sim cross-validation | Hardware deployment → `roborigo-deploy` |

## Dependencies

| Dependency | Role |
|---|---|
| [Isaac Lab](https://github.com/isaac-sim/IsaacLab) | Simulation framework (BSD-3-Clause) |
| Isaac Sim | Physics runtime |
| [RSL-RL](https://github.com/leggedrobotics/rsl_rl) | PPO implementation |
| [`roborigo-description`](../roborigo-description/index.md) | Joint definitions, MJCF, USD and actuator parameters |

Install Isaac Lab **outside this repository** following its official documentation. The extension also requires
`psutil`, `onnxscript`, `wandb>=0.19`, `mujoco` and `onnxruntime` (see `source/roborigo/setup.py`).

## Directory structure

```
roborigo-rl-isaaclab/
├── README.md
├── THIRD_PARTY_NOTICES.md
├── pyproject.toml                      # isort and pyright configuration
├── LICENCE                              # Apache-2.0 license
├── LICENSES/                            # Upstream licenses
├── source/
│   ├── roborigo/                           # Isaac Lab extension (pip install -e source/roborigo)
│   │   ├── config/extension.toml
│   │   ├── setup.py
│   │   └── roborigo/
│   │       ├── robots/roborigo.py          # Joint order, tracked bodies, action scaling and speed limits
│   │       ├── assets/roborigo/            # URDF, MJCF, USD, meshes and training assets
│   │       ├── tasks/tracking/          # Motion tracking and AMP tracking
│   │       ├── tasks/amp_locomotion/     # AMP omnidirectional velocity control
│   │       └── utils/                   # ONNX export, AMP-PPO and custom runner
│   └── motion/roborigo/                    # Reference motion and expert omnidirectional walking and running data
└── scripts/
    ├── train.py                         # RSL-RL training entry point
    ├── play.py                          # Playback and ONNX export
    ├── cli_args.py
    ├── csv_to_npz.py                    # CSV to training NPZ with sole height validation
    ├── replay_npz.py                    # Play NPZ in Isaac
    ├── sim2sim.py                       # MuJoCo sim2sim validation
    ├── convert2rknn.py                  # ONNX to RKNN for NPU deployment
    └── upload_npz.py                    # Upload motion to the WandB registry
```

Task IDs

| Task ID | Purpose |
|---|---|
| `Roborigo-Tracking-v0` | Training with adaptive sampling |
| `Roborigo-Tracking-Play-v0` | Playback and export |
| `Roborigo-Tracking-Run-v0` | Running tracking with relaxed termination thresholds |
| `Roborigo-AMP-Tracking-v0` | AMP motion tracking |
| `Roborigo-AMP-Omni-v0` | AMP velocity commands for forward, backward, lateral and yaw motion, plus standing |

> Filenames and symbols under `source/roborigo/roborigo/assets/roborigo/` use `roborigo.*` and `ROBORIGO_*`.
> Keep the asset package intact. The extension exposes only `ROBORIGO_*` names.

## Usage

```bash
# 0) Activate the Isaac Sim / Isaac Lab environment. Run commands at the repository root.
conda activate edu3_isaaclab

# 1) Install the extension
python -m pip install -e source/roborigo

# 2) Train
python scripts/train.py --task Roborigo-Tracking-v0 --headless

# 3) Play and export ONNX
python scripts/play.py --task Roborigo-Tracking-Play-v0

# 4) Convert retargeted CSV to training NPZ
python scripts/csv_to_npz.py --robot roborigo \
    --input_file source/motion/roborigo/csv/dance1_subject2.csv --input_fps 30 \
    --output_name source/motion/roborigo/npz/dance1_subject2 --output_fps 50

# 5) MuJoCo sim2sim validation
python scripts/sim2sim.py --robot roborigo \
    --motion_file source/motion/roborigo/npz/run1_subject2.npz \
    --xml_path source/roborigo/roborigo/assets/roborigo/mjcf/roborigo.xml \
    --policy_path /path/to/roborigo_policy.onnx --loop
```

[`roborigo-retarget`](../roborigo-retarget/index.md) generates the motion CSV. Human motion datasets such as LAFAN1 can also be retargeted.

## IMU and deployment contract

- Assets use the `imu` site in `mjcf/roborigo.xml` and `imu_ang_vel`, `imu_lin_vel`, `imu_lin_acc`.
  Isaac Lab attaches `ImuCfg` to `base_link` using the offset from `roborigo-description/config/imu.yaml`.
- Training uses a 120-dimensional tracking actor with IMU-based `base_ang_vel`. The 72-dimensional AMP actor
  reads `base_ang_vel` and `projected_gravity` from the IMU.
- Only the data source changes. Dimensions remain 120/228 for tracking and 72/75 for AMP.

Differences from the 120-dimensional student policy in `roborigo-deploy`

- Deployment zeros slots 42–44 and fills 51–53 with reference root linear velocity. Training uses simulated observations.
- Deployment can use a 20 ms first-order gyro low-pass filter (`speech_ft3`). Training uses raw IMU angular velocity.
- Deployment can apply constant pitch and roll offsets to the quaternion. Training omits these offsets.
- With the current identity `quat_wxyz`, `motion_anchor_ori_b` uses torso link orientation.
  For a non-identity mounting rotation, compute this observation as IMU quaternion × torso yaw
  so that the orientation channel reflects the mounting rotation.

To export a student policy that meets the deployment contract, reproduce the slot substitutions,
low-pass filter and offsets during training.

## Status and plans

- ☑ Migrate Isaac Lab extension and scripts and rename to `roborigo`
- ☑ Add attribution and notices in `THIRD_PARTY_NOTICES.md`, `LICENSES/`, scripts and documentation
- ☑ Verify five task registrations and parse environment and training configurations for tracking, AMP tracking and AMP omni
- ☑ Run one PPO/AMP-PPO update with two environments and 48 simulation steps for each of the three training tasks
- ☐ Verify `play` playback
- ☐ Declare the exact `roborigo-description` version
- ☐ Align reward terms and action scaling with `roborigo-rl-mjlab`
- ☐ Replace exploratory motions with mature motions in `source/motion/roborigo/`

## Related repositories

- [`roborigo-description`](../roborigo-description/index.md) — Robot description (**upstream dependency**)
- [`roborigo-retarget`](../roborigo-retarget/index.md) — Reference motions
- [`roborigo-rl-mjlab`](../roborigo-rl-mjlab/index.md) — Alternative training backend
- `roborigo-deploy` — Policy deployment

## License

This repository uses Apache License 2.0. Migrated upstream components use the MIT License.
The licenses are compatible. Retain the upstream copyright and license notices in
[`THIRD_PARTY_NOTICES.md`](https://github.com/ZerothRobot/roborigo-rl-isaaclab/blob/425204974ff5aa5225e98ae1f27cec396cb2680a/THIRD_PARTY_NOTICES.md) and [`LICENSES/`](https://github.com/ZerothRobot/roborigo-rl-isaaclab/tree/425204974ff5aa5225e98ae1f27cec396cb2680a/LICENSES/).
The workspace register is [`../roborigo/THIRD_PARTY_NOTICES.md`](https://github.com/ZerothRobot/roborigo/blob/HEAD/THIRD_PARTY_NOTICES.md).

## AMP-PPO training

The extension includes AMP-PPO, its discriminator and runner, the Isaac Lab environment wrapper and the Roborigo expert motion adapter. It runs independently of the beyondAMP sources in Downloads. Use the existing `edu3_isaaclab` Conda environment.

```bash
conda activate edu3_isaaclab
python -m pip install -e source/roborigo
python scripts/train.py --task Roborigo-AMP-Tracking-v0 --headless
```

AMP tracking uses existing Roborigo tracking NPZ files containing `joint_names`, `joint_pos`, `joint_vel`, `body_names`, `body_pos_w`, `body_quat_w`, `body_lin_vel_w` and `body_ang_vel_w`. Select expert motion with `--motion_file` and override `--num_envs` and `--max_iterations` as usual. The discriminator uses relative joint positions, joint velocities and local root linear and angular velocity. The adapter reorders joints by name and validates required fields. See [`docs/amp-training-design.md`](https://github.com/ZerothRobot/roborigo-rl-isaaclab/blob/425204974ff5aa5225e98ae1f27cec396cb2680a/docs/amp-training-design.md).

## AMP omnidirectional velocity training

AMP provides independent tracking and velocity command tasks. The omnidirectional task reads 14 bundled expert motions in `source/motion/roborigo/amp_omni/*.npz` by default and runs without other repositories. Use `--amp_motion_files` to supply a custom set. Isaac Lab’s `AppLauncher` starts the pip installation of Isaac Sim 5.0.

```bash
python scripts/train.py --task Roborigo-AMP-Omni-v0 --headless
```

For a minimal training check, run one update for each of the three tasks.

```bash
python scripts/train.py --task Roborigo-Tracking-v0 --headless --num_envs 2 --max_iterations 1
python scripts/train.py --task Roborigo-AMP-Tracking-v0 --headless --num_envs 2 --max_iterations 1
python scripts/train.py --task Roborigo-AMP-Omni-v0 --headless --num_envs 2 --max_iterations 1
```

See [`docs/amp-training-design.md`](https://github.com/ZerothRobot/roborigo-rl-isaaclab/blob/425204974ff5aa5225e98ae1f27cec396cb2680a/docs/amp-training-design.md) and [`docs/amp-omni-locomotion-design.md`](https://github.com/ZerothRobot/roborigo-rl-isaaclab/blob/425204974ff5aa5225e98ae1f27cec396cb2680a/docs/amp-omni-locomotion-design.md) for AMP-PPO implementation, data adaptation and task boundaries.
