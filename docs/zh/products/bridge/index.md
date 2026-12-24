# Bridge

这里是 Bridge 产品文档入口。你可以在本页了解小桥的产品定位、整机规格、运动能力和硬件接口。

**文档版本** V1.0  
**适用机型** 小桥 / Zeroth Bridge

> **文档状态**　具体产品定义、规格、兼容版本和操作步骤需由 Bridge 产品团队确认后发布。

## 文档目录

- [**产品概览**](#bridge-overview)　了解产品定位、适用机型、整机规格、运动能力和硬件接口。
- **快速开始**　准备开发环境，了解连接方式和首次验证要求。
- **操作指南**　查找遥操作、设备配置、升级和维护说明。
- **开发参考**　查看开源仓库、通信协议、SDK/API、训练示例与硬件集成资料。
- **故障排查**　按连接、配置、运行和升级问题查找相关资料。

<a id="bridge-overview"></a>

## 产品概览

### 产品定位

元点机器人的开源体系由两部分组成。**小桥（Zeroth Bridge）**是机器人本体，**OpenBridge** 是面向具身智能开发者的开源生态。

<p align="center">
  <img src="./overview.png" alt="Zeroth Bridge 小桥机器人" width="560" />
</p>

小桥是一款小型人形机器人，面向展示、教育、遥操及小物体交互，也适配家庭部署。小桥单手可拎取，低噪、轻量化，对家具和人员的潜在伤害更低，无需实验室级场地。

OpenBridge 是首个面向具身智能领域开发者的全开源生态，旨在基于最好用的具身本体，打造开放协作的开发者平台，支持全球创作者共建、共享、共创机器人能力。

- **平台属性**　OpenBridge 为机器人创新提供协作平台，降低具身机器人开发与技能创作的门槛。
- **核心载体**　开发者、爱好者和硬件合作伙伴可以使用统一的开发工具、共享训练资源与技能广场。
- **社区理念**　社区鼓励参与者自由分享、复用和改进机器人技能与技术方案，在已有成果上共同创作。

### 整机外观

<p align="center">
  <img src="./appearance.png" alt="Zeroth Bridge 整机外观（图 1）" width="48%" />
</p>

<a id="bridge-specs"></a>

### 整机规格

| 项目 | 规格 | 说明 |
| --- | --- | --- |
| 整机高度 | 88 cm | 适合展示、教育、遥操和小物体交互 |
| 肩膀高度 | 72 cm | 适合在低台面、儿童桌和地面附近展示动作，不适合在成人厨房台面进行精细操作 |
| 髋部高度 | 46 cm | 决定步态质心、摔倒高度和安全测试边界，也更容易给人平等、可靠的助手感 |
| 腿部长度 | 约 46 cm | 结构段长度影响布线、外壳与机械堆叠，Z 向投影长度影响站立高度和步态 |
| 手臂长度 | 31.5 cm（含拳头） | 当前更接近短臂动作展示与遥操验证平台，视觉上融入家居，无压迫感 |
| 肩宽 | 22 cm | 在保留自碰撞避让空间的同时，减少对手臂工作空间的占用 |
| 整机质量 | 13 kg | 轻量化、高动态 |

### 自由度配置

<table width="90%">
  <thead>
    <tr>
      <th width="175" align="center">身体部位</th>
      <th width="240" align="center">名称</th>
      <th width="150" align="right">自由度</th>
      <th width="215" align="right">峰值力矩</th>
    </tr>
  </thead>
  <tbody>
    <tr><td rowspan="4" align="center" valign="middle">手臂</td><td>肩部上下</td><td align="right">1</td><td align="right">10 N·m</td></tr>
    <tr><td>肩部前后</td><td align="right">1</td><td align="right">10 N·m</td></tr>
    <tr><td>肩部内外</td><td align="right">1</td><td align="right">10 N·m</td></tr>
    <tr><td>肘部上下</td><td align="right">1</td><td align="right">10 N·m</td></tr>
    <tr><td align="center" valign="middle">腰部</td><td>腰部旋转</td><td align="right">1</td><td align="right">25 N·m</td></tr>
    <tr><td rowspan="4" align="center" valign="middle">腿部</td><td>髋关节</td><td align="right">1</td><td align="right">55 N·m</td></tr>
    <tr><td>大腿</td><td align="right">2</td><td align="right">25 N·m</td></tr>
    <tr><td>膝盖</td><td align="right">1</td><td align="right">55 N·m</td></tr>
    <tr><td>踝关节</td><td align="right">2</td><td align="right">25 N·m</td></tr>
  </tbody>
</table>

### 运动与作业能力

| 项目 | 当前能力 |
| --- | --- |
| 行走 / 运动速度 | 0.2–0.8 m/s |
| 负载能力 | 支持在本体上加装设备 |
| 作业任务 | 展示、教育、遥操和小物体交互，可用于动作演示与开发验证 |
| 已稳定实现的动作 | 站立、行走、后手翻、低难度舞蹈 |
| 遥操作方式 | 基础遥控、VR 跟随 |

### 机械本体整体结构设计

小桥采用小型人形设计，机身苗条，整机高度为 88 cm，质量为 13 kg。关键尺寸与质量以[整机规格表](#bridge-specs)为准。

<p align="center">
  <img src="./structure.png" alt="Zeroth Bridge 机身结构" width="640" />
</p>

### 传感器与硬件接口

当前版本标配 IMU 与电机内部反馈，不搭载激光雷达或摄像头。小桥已预留相关硬件接口，支持 DIY、外观改造与第三方硬件接入。
