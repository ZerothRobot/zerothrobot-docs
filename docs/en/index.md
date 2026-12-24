# ZerothRobot Documentation Center

This site brings together usage and development material for ZerothRobot products, organized by model.

## Products

| Product | Documentation entry | Documentation status |
| :--- | :--- | :--- |
| M1_EDU | [M1_EDU walking policy tutorial](products/m1_edu/index.md) | mjlab training, simulation playback, policy packaging, and hardware deployment |
| Bridge | [Bridge product documentation](products/bridge/index.md) | Framework established, product material to be added |
| Roborigo | [Roborigo product documentation](products/roborigo/index.md) | Product overview, assembly guide, paper reproductions and GitHub repositories |
| Zeroth Arm | [Zeroth Arm product documentation](products/joyin-arm/index.md) | Robotic arm tutorial included |

## Frequently asked questions

See the [FAQ](faq.md) for common questions and the information needed when reporting an issue.

## Documentation updates

This repository maintains the documentation source files and the product catalog. Pull Requests run strict build checks; after merging into `main`, the public website repository reads this repository and publishes to `https://zerothrobot.github.io/docs/`. The website repository synchronizes once per hour, and publishing can also be triggered immediately after a documentation update by configuring `DOCS_PUBLISH_TOKEN`.
