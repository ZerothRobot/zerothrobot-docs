---
roborigo_product: true
---

# Watch Your Step

**Anticipated Perception for Humanoid Locomotion**<br>
Matthias Heyrman, Chenhao Li, Ioannis Dadiotis, Marco Hutter · ETH Zurich

[arXiv](https://arxiv.org/abs/2610.29612) · [Original project](https://leggedrobotics.github.io/watch-your-step/) · [roborigo-WYS](../../repositories/roborigo-wys/index.md) · [GitHub](https://github.com/ZerothRobot/roborigo-WYS)

## Method and port { #method }

How high is the ground around the next two steps? Watch Your Step trains a foothold prediction model (FPM) alongside the walking policy. The FPM uses proprioception and the velocity command to predict the next two footholds. The policy reads a 7 × 7 elevation patch around each prediction.

The original paper uses Unitree G1. The team scaled the terrain to the leg length of the 21-DoF Roborigo and set the height scan to 0.8 m × 0.5 m at 0.025 m resolution.

**Validation scope**　These results are from Isaac Lab simulation. Hardware validation on Roborigo is still pending.

## Six terrain types { #terrain }

Each clip is an excerpt from a continuous 10-second recording with a forward command of 0.5 m/s.

<div class="wys-scenes">
<figure><img alt="Stairs" src="../../../../assets/roborigo/wys/01_staircase.gif" width="380"><figcaption><b>Staircase</b> — 0.50 m/s, 0.05 m rise</figcaption></figure>
<figure><img alt="Boxes" src="../../../../assets/roborigo/wys/02_boxes.gif" width="380"><figcaption><b>Random boxes</b> — 0.02–0.10 m</figcaption></figure>
<figure><img alt="Rough terrain" src="../../../../assets/roborigo/wys/03_rough.gif" width="380"><figcaption><b>Rough ground</b> — 0.01–0.03 m noise</figcaption></figure>
<figure><img alt="Slope" src="../../../../assets/roborigo/wys/04_slope.gif" width="380"><figcaption><b>Slope</b> — 0.0–0.35 gradient</figcaption></figure>
<figure><img alt="Stepping stones" src="../../../../assets/roborigo/wys/05_stones.gif" width="380"><figcaption><b>Stepping stones</b> — 0.12–0.30 m stones</figcaption></figure>
<figure><img alt="Pits and gaps" src="../../../../assets/roborigo/wys/06_pit.gif" width="380"><figcaption><b>Pit and gap</b> — 0.05–0.15 m gaps</figcaption></figure>
</div>

## Fixed-difficulty evaluation { #evaluation }

The team used a fixed terrain seed and about 80 episodes per level. Each 10-second episode had a 5 m target. **Distance completion** measures the fraction of that distance covered. The fall rate counts episodes that ended early. Dashes mark unreported values.

| Level | Distance completion, undisturbed | Falls, undisturbed | Falls with training disturbances |
| --- | ---: | ---: | ---: |
| 4 | 79.8% | 1.2% | — |
| 5 | 81.1% | 1.2% | 1.2% |
| 6 | 77.4% | 2.5% | — |
| 7 | 68.4% | 1.2% | 1.2% |
| 8 | 76.1% | 0.0% | — |
| 9 | 67.7% | 7.4% | 3.8% |
| 10 | 65.0% | 7.2% | 4.9% |

## Reproduction steps { #reproduce }

1. Use Python 3.11, Isaac Sim 5.1, Isaac Lab 2.3.0 and `rsl-rl-lib==3.3.0`. Run `pip install -e .` at the repository root.
2. Train `FPM-Roborigo-v0` for 30,000 iterations, then fine-tune the base checkpoint on `FPM-Roborigo-Hard-v0` for another 10,000 iterations.
3. Substitute your own run directory and checkpoint paths before running the fixed-difficulty evaluation. The bundled `demo/` weights are for demonstrations. The report used the fine-tuned `model_39999.pt`.

[Training, evaluation and recording commands](../../repositories/roborigo-wys/index.md#commands) · [Cite the paper](../../repositories/roborigo-wys/index.md#citation)
