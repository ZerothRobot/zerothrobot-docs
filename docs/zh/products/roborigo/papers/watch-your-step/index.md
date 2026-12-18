---
roborigo_product: true
---

# Watch Your Step

**Anticipated Perception for Humanoid Locomotion**<br>
Matthias Heyrman, Chenhao Li, Ioannis Dadiotis, Marco Hutter · ETH Zurich

[arXiv](https://arxiv.org/abs/2610.29612) · [原项目](https://leggedrobotics.github.io/watch-your-step/) · [roborigo-WYS](../../repositories/roborigo-wys/index.md) · [GitHub](https://github.com/ZerothRobot/roborigo-WYS)

## 方法与移植 { #method }

下一步落脚点附近的地面有多高？Watch Your Step 用足点预测模型（FPM）根据本体感知和速度指令预测接下来两个落脚点，策略只读取每个落脚点周围 7 × 7 的高度栅格。预测模型与行走策略联合训练。

原论文使用 Unitree G1。团队将这套方法移植到 21 自由度的 Roborigo，按腿长缩放地形，并采用 0.8 m × 0.5 m 的高度扫描范围，分辨率为 0.025 m。

**验证范围**　下列结果均来自 Isaac Lab 仿真。Roborigo 尚未完成实机验证。

## 六种地形 { #terrain }

每段动图节选自 10 秒连续行走录制，前进速度指令为 0.5 m/s。

<div class="wys-scenes">
<figure><img alt="阶梯" src="../../../../assets/roborigo/wys/01_staircase.gif" width="380"><figcaption><b>阶梯</b> —— 0.50 m/s，台阶高 0.05 m</figcaption></figure>
<figure><img alt="随机方块" src="../../../../assets/roborigo/wys/02_boxes.gif" width="380"><figcaption><b>随机方块</b> —— 0.02–0.10 m</figcaption></figure>
<figure><img alt="粗糙地面" src="../../../../assets/roborigo/wys/03_rough.gif" width="380"><figcaption><b>粗糙地面</b> —— 0.01–0.03 m 噪声</figcaption></figure>
<figure><img alt="坡面" src="../../../../assets/roborigo/wys/04_slope.gif" width="380"><figcaption><b>坡面</b> —— 梯度 0.0–0.35</figcaption></figure>
<figure><img alt="踏石" src="../../../../assets/roborigo/wys/05_stones.gif" width="380"><figcaption><b>踏石</b> —— 石块 0.12–0.30 m</figcaption></figure>
<figure><img alt="坑与沟" src="../../../../assets/roborigo/wys/06_pit.gif" width="380"><figcaption><b>坑与沟</b> —— 缝隙 0.05–0.15 m</figcaption></figure>
</div>

## 固定难度评测 { #evaluation }

在固定地形种子下，每级约 80 个回合，每回合 10 秒，目标距离 5 m。**距离完成率**是实际前进距离占目标距离的比例。摔倒率按提前终止的回合占比计算。表中破折号表示未报告。

| 地形等级 | 无扰动距离完成率 | 无扰动摔倒率 | 加训练扰动后的摔倒率 |
| --- | ---: | ---: | ---: |
| 4 | 79.8% | 1.2% | — |
| 5 | 81.1% | 1.2% | 1.2% |
| 6 | 77.4% | 2.5% | — |
| 7 | 68.4% | 1.2% | 1.2% |
| 8 | 76.1% | 0.0% | — |
| 9 | 67.7% | 7.4% | 3.8% |
| 10 | 65.0% | 7.2% | 4.9% |

## 复现流程 { #reproduce }

1. 使用 Python 3.11、Isaac Sim 5.1、Isaac Lab 2.3.0 和 `rsl-rl-lib==3.3.0`，在仓库根目录执行 `pip install -e .`。
2. 对 `FPM-Roborigo-v0` 训练 30,000 次迭代，再从基础检查点切换到 `FPM-Roborigo-Hard-v0` 微调 10,000 次。
3. 使用自己的训练输出替换示例中的运行目录和检查点路径，再运行固定难度评测。仓库的 `demo/` 仅提供演示权重，报告采用的是微调后的 `model_39999.pt`。

[查看训练、评测与录制命令](../../repositories/roborigo-wys/index.md#commands) · [引用论文](../../repositories/roborigo-wys/index.md#citation)
