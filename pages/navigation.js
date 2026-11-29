const navigation = document.getElementById("mobile-sections");

navigation?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navigation.hidePopover());
});
