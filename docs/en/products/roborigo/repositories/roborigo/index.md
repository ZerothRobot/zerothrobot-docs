---
roborigo_product: true
title: roborigo
---

# Roborigo

[Original README · 63862e3a](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/README.md)

<div align="center">

  <p><em>Print it. Build it. Train it. Make it move. And share it.</em></p>
  <p>
    <a href="https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/LICENSE"><small>License: Apache-2.0</small> </a>
    <small>21 degrees of freedom</small>
    <small>FDM printable</small>
    <small>RDK X5</small>
  </p>
</div>

---

Roborigo is an open-source humanoid robot: 21 degrees of freedom, FDM-printable structure, modular joint modules, reinforcement-learning policies on an RDK X5. This repository is its index — overview, architecture notes and the repository map.

## Demo

<table align="center">
  <tr>
    <td align="center"><img src="../../../../assets/roborigo/readmes/roborigo/roborigo-blender-build.gif" alt="Blender assembly animation" width="250"></td>
    <td align="center"><img src="../../../../assets/roborigo/readmes/roborigo/roborigo-walk-debug.gif" alt="Roborigo walking on hardware" width="250"></td>
    <td align="center"><img src="../../../../assets/roborigo/readmes/roborigo/roborigo-demo-interaction.gif" alt="Roborigo at the DDC 2026 live demo" width="250"></td>
  </tr>
  <tr align="center">
    <td><sub>Assembly</sub></td>
    <td><sub>Walking</sub></td>
    <td><sub>Live demo</sub></td>
  </tr>
</table>

Simulator: [Hugging Face Space](https://huggingface.co/spaces/ZerothRobot/ZerothRobot-simulator).

## Repositories

| Repository | Access | Role |
|---|---|---|
| [roborigo](https://github.com/ZerothRobot/roborigo) | public | Documentation and component index (this repository) |
| [roborigo-description](https://github.com/ZerothRobot/roborigo-description) | public | Robot description: URDF v2.2, MJCF, meshes, joint limits and actuator parameters |
| [roborigo-hardware](https://github.com/ZerothRobot/roborigo-hardware) | public | V0.2 SolidWorks parts and assemblies, `BOM.xlsx` with price snapshot and harness tables |
| [roborigo-retarget](https://github.com/ZerothRobot/roborigo-retarget) | public | SMPL-X / BVH motion to joint trajectories (inverse kinematics) |
| [roborigo-rl-mjlab](https://github.com/ZerothRobot/roborigo-rl-mjlab) | public | Training backend A: mjlab + MuJoCo-Warp |
| [roborigo-rl-isaaclab](https://github.com/ZerothRobot/roborigo-rl-isaaclab) | public | Training backend B: Isaac Lab |
| [roborigo-supermimic](https://github.com/ZerothRobot/roborigo-supermimic) | public | SuperMimic implementation for the 21-DoF body |
| [zerothrobot-simulator](https://github.com/ZerothRobot/zerothrobot-simulator) | public | Browser simulator: MuJoCo WASM, ONNX Runtime Web, Three.js |
| roborigo-deploy | private | RDK X5 deployment: C++17, ONNX Runtime, SocketCAN FD, browser console |
| roborigo-pipeline | private | Cross-repository CI, packaging and distribution |
| roborigo-appearance | private | Shells and DIY helper tools |
| roborigo-navigation | private | Navigation and localization demos |
| roborigo-PartyMimic | private | Whole-body tracking on a 41 h motion library (G1, RP1) |
| roborigo-xmimic | private | JAX whole-body tracking (G1) |
| roborigo-game | private | Unity digital-twin demo |

## The robot

| Item | Value |
|---|---|
| Degrees of freedom | 21 — 12 legs, 1 torso, 8 arms |
| Links and joints | 22 links, 21 hinge joints; the MJCF adds a floating base |
| Mass | 9.55 kg from the URDF model; 9.89 kg measured |
| Actuators | 25 N·m × 6 (legs) + 10 N·m × 15 (arms, waist, ankles) |
| Motion range | most joints 24 rad/s, ankles 12 rad/s |
| Structure | FDM-printable parts; V0.2 SolidWorks source in `roborigo-hardware` |
| Description | URDF (source) + MJCF + STL meshes; joint order and limits in `config/*.yaml` |
| Power | 48 V / 5 Ah battery |
| Compute | RDK X5, aarch64, Ubuntu 22.04.5 LTS, ONNX Runtime 1.22.0 |

## Pipeline

```text
motion data
  → roborigo-retarget          inverse kinematics → joint trajectories
  → roborigo-rl-mjlab / roborigo-rl-isaaclab   PPO → checkpoint
  → ONNX + task configuration + golden assets
  → roborigo-deploy on RDK X5  4 × SocketCAN FD → 21 actuators
  → hardware validation → records → next iteration
```

`roborigo-description` is the single source of truth for joint order, limits and actuator parameters, shared by retargeting, training and deployment.

## Getting started

```text
<workspace>/
├── roborigo/                 # documentation and index
├── roborigo-description/     # robot description
├── roborigo-hardware/        # V0.2 CAD and BOM
├── roborigo-retarget/        # motion retargeting
├── roborigo-rl-mjlab/        # training backend A
├── roborigo-rl-isaaclab/     # training backend B
├── roborigo-supermimic/      # SuperMimic reproduction
└── zerothrobot-simulator/    # browser simulator
```

Each component runs in its own repository:

```bash
git clone https://github.com/ZerothRobot/roborigo-description.git
git clone https://github.com/ZerothRobot/roborigo-rl-mjlab.git

cd roborigo-rl-mjlab
python scripts/train.py RoboRigo-Flat
```

On the robot:

```bash
# inside roborigo-deploy on the RDK X5
python3 tools/verify_deploy.py
sudo bash tools/setup_board.sh
export ROBORIGO_ORT_DIR=/opt/onnxruntime-1.22.0
bash tools/build_board.sh
bash tools/start_console.sh               # http://<board-ip>:8080
```

Confirm robot variant, joint mapping, zero positions and an e-stop before driving the hardware.

## Documentation

| Path | Content |
|---|---|
| [`docs/architecture.md`](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/docs/architecture.md) | Repository split, data flow, local symlink policy |
| [`docs/naming.md`](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/docs/naming.md) | Repository, package and asset naming rules |
| [`THIRD_PARTY_NOTICES.md`](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/THIRD_PARTY_NOTICES.md) | Third-party components and licenses |
| [`LICENSE`](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/LICENSE) | Apache License 2.0 |

## Contributing

Module-level issues and pull requests belong to the corresponding repository; this repository takes the index, cross-repository documentation and architecture notes. A replication record states the base version, what changed, which checks ran, and what failed. New third-party code, models or data also update `THIRD_PARTY_NOTICES.md`.

## License

Apache License 2.0. `roborigo-retarget` and `roborigo-supermimic` are MIT; third-party components follow their own licenses, listed in [`THIRD_PARTY_NOTICES.md`](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/THIRD_PARTY_NOTICES.md).
