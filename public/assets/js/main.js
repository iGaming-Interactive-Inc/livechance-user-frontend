// =============================================================================
// ONSCROLL COLOR CHANGE NAVBAR START
// =============================================================================
$(window).on("scroll", function (slow)
{
    if ($(window).scrollTop() > 0)
    {
        $("#navbarScroll").addClass("scrollTop");
    } else
    {
        //remove the background property so it comes transparent again (defined in your css)
        $("#navbarScroll").removeClass("scrollTop");
    }
});
// =============================================================================
// ONSCROLL COLOR CHANGE NAVBAR END
// =============================================================================



// =============================================================================
// MOBILE NAVBAR START
// =============================================================================
function expandHistory() {
    var navbarMenu = document.getElementById("expandContainer");
    navbarMenu.classList.toggle("expand-container");
}
// =============================================================================
// MOBILE NAVBAR END
// =============================================================================



// =============================================================================
// SIDENAV START
// =============================================================================
function sidenavExpand() {
    var sidenavBtnBox = document.getElementById("sidenavBtnBox");
    sidenavBtnBox.classList.toggle("open");
    var sidenav = document.getElementById("sidenav");
    sidenav.classList.toggle("sidenavExpand");
    var sidenavOpen = document.getElementById("sidenavOpen");
    sidenavOpen.classList.toggle("sidenavExpand");
}
// =============================================================================
// SIDENAV END
// =============================================================================