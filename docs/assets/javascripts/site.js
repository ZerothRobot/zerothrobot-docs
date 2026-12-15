// 分组标题控制整行收放，概览页使用独立的子项链接。
const navigationGroups = document.querySelectorAll(".md-sidebar--primary .md-nav__item--nested");
for (const group of navigationGroups) {
  const toggle = group.querySelector(":scope > .md-nav__toggle");
  const title = group.querySelector(":scope > label.md-nav__link");
  const submenu = group.querySelector(":scope > .md-nav");
  if (!toggle || !title || !submenu) continue;

  if (group.classList.contains("md-nav__item--section")) toggle.checked = true;
  title.tabIndex = 0;
  title.setAttribute("role", "button");
  title.querySelector(".md-nav__icon")?.setAttribute("aria-hidden", "true");

  const updateExpanded = () => {
    title.setAttribute("aria-expanded", String(toggle.checked));
    submenu.setAttribute("aria-expanded", String(toggle.checked));
  };
  updateExpanded();
  toggle.addEventListener("change", updateExpanded);
  title.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) title.click();
  });
}

const drawerToggle = document.querySelector("#__drawer");
const fixedSidebarViewport = window.matchMedia("(min-width: 60em)");

function closeDrawerWhenSidebarBecomesFixed(viewport) {
  if (viewport.matches && drawerToggle) {
    drawerToggle.checked = false;
  }
}

closeDrawerWhenSidebarBecomesFixed(fixedSidebarViewport);
fixedSidebarViewport.addEventListener("change", closeDrawerWhenSidebarBecomesFixed);

// 小屏仅显示品牌名称，滚动后仍由主题显示当前章节标题。
const siteTitle = document.querySelector(".md-header__topic:first-child .md-ellipsis");
if (siteTitle) {
  const fullTitle = siteTitle.textContent.trim();
  const compactHeader = window.matchMedia("(max-width: 30em)");
  const updateTitle = () => {
    siteTitle.textContent = compactHeader.matches ? "ZerothRobot" : fullTitle;
  };
  updateTitle();
  compactHeader.addEventListener("change", updateTitle);
}
