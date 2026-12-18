---
roborigo_product: true
title: roborigo-hardware
---

# Roborigo Hardware

[Original README · 26619ab2](https://github.com/ZerothRobot/roborigo-hardware/blob/26619ab2429bae9c384c72436ed8510d072826a0/README.md)

**Mechanical design source files for Roborigo — a 3D-printable, open-source humanoid robot.**

[**License**](https://github.com/ZerothRobot/roborigo-hardware/blob/26619ab2429bae9c384c72436ed8510d072826a0/LICENSE)
[**Hardware**](https://github.com/ZerothRobot/roborigo-hardware)
[**CAD**](https://www.solidworks.com/)
[**Project**](https://github.com/ZerothRobot/roborigo)

## About

This repository is the hardware component of **[Roborigo](https://github.com/ZerothRobot/roborigo)**, containing the mechanical design source files (SolidWorks parts and assemblies) for the robot body.

Roborigo is a 3D-printable, open-source humanoid robot with **21 degrees of freedom** and modular actuators:

- **21 DOF** — 12 in the legs, 1 in the torso, 8 in the arms.
- **Modular joint modules** — 25 N·m × 6 (legs) + 10 N·m × 15 (arms, waist, ankles) peak torque.
- **3D printable** — Structural components can be made with a standard FDM 3D printer.
- **Power** — 48 V / 5 Ah battery.
- **Weight** — **Under 10 kg, about 9.89 kg measured, light enough to carry with one hand**; the URDF model sums to about 9.55 kg (excluding wiring, fasteners and other physical differences).

## Repository Contents

```
roborigo-hardware/
├── BOM.xlsx                 # Reference bill of materials (with prices)
└── Roborigo_V0.2/           # V0.2 mechanical design (SolidWorks)
    ├── Roborigo.SLDASM      # Full robot assembly
    ├── edu6.SLDASM          # EDU variant assembly
    ├── *.SLDPRT             # Individual part files
    └── *.STEP               # Joint module STEP references
```

The part files include:

- **Joint modules** — 10 Nm / 25 Nm joint modules (production version V3.11-0929), including mirrored variants.
- **Body structure** — Chest, waist, hip, shoulders, upper/fore arms, thighs, knees, shanks, feet, and connecting brackets.
- **Mounting parts** — Battery fixing plates, communication board supports, development board carriers, and IMU mount.
- **Zero-position calibration fixtures** — Calibration jigs for hip, waist, shoulder, elbow, knee, thigh-hip, and shank-flange joints.
- **Mirrored parts** — Left/right mirrored variants (file names prefixed with `镜向`).

> Note: Part files currently use Chinese file names. `镜向` means "mirrored", and `零位校准件` means "zero-position calibration fixture".

## Bill of Materials

`BOM.xlsx` is the reference build list for one complete robot:

- **Compute and sensing** — RDK X5 (8 GB recommended), 64 GB microSD card, BMI088 IMU.
- **Motion** — 15 × 10 N·m + 6 × 25 N·m joint modules, plus a USB-to-CAN adapter board.
- **Power and safety** — 48 V / 5 Ah detachable battery, 48 V 2.5 A charger, DC breaker, 25–30 A emergency stop.
- **Small parts** — XT30(2+2) harness, M2.5/M3 screws, pins, thrust bearings, rod-end bearings, universal joints, printed filament.

The workbook also carries two wiring sheets: a purchase summary (21 × XT30(2+2) harnesses + 1 × XT60, 351 cm total) and a per-cable detail table with routing, length and solder direction.

> Prices and marketplace links are a snapshot taken when the list was ordered. They are for budgeting and part selection only — actual prices move, and the links are not a supply commitment.

## Getting Started

1. Clone this repository as a sibling directory of the other Roborigo component repositories (see the [workspace layout](https://github.com/ZerothRobot/roborigo#quick-start)).
2. Open `Roborigo_V0.2/Roborigo.SLDASM` with a recent version of **SolidWorks** to inspect the full assembly.
3. Structural parts can be exported to STL for FDM 3D printing. Print settings and per-part material recommendations will be provided with the assembly guide.

The authoritative robot description (URDF / MJCF / meshes / joint definitions / actuator parameters) lives in **[roborigo-description](https://github.com/ZerothRobot/roborigo-description)**, not in this repository.

## Roadmap

The following materials are not public yet and will be released **during 2026** as the full
development chain opens. Until then, "clone this repository and replicate the whole robot
without ambiguity" must not be treated as an existing capability:

- Assembly guide and calibration procedure
- Print settings and material recommendations
- Electronics and PCB design files

## Related Repositories

| Repository | Responsibility |
|---|---|
| **[roborigo](https://github.com/ZerothRobot/roborigo)** | Documentation and repository index |
| **[roborigo-description](https://github.com/ZerothRobot/roborigo-description)** | Authoritative robot description (URDF / MJCF / meshes) |
| **roborigo-appearance** | Enclosures and DIY tools (depends on this repository; opens in 2026) |

## License

This project is licensed under the [Apache License 2.0](https://github.com/ZerothRobot/roborigo-hardware/blob/26619ab2429bae9c384c72436ed8510d072826a0/LICENSE), consistent with the main Roborigo repository.
