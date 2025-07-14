const settings = {
  initialSlide: 0,
  dots: false,
  infinite: false,
  arrows: true,
  speed: 600,
  margin: 10,
  autoplay: false,
  slidesToShow: 7,
  slidesToScroll: 5,
  variableWidth: true,
  rows: 1,
  responsive: [
    {
      breakpoint: 1025,
      settings: {
        slidesToShow: 5,
        slidesToScroll: 2
      }
    },
    {
      breakpoint: 769,
      settings: {
        slidesToShow: 4,
        slidesToScroll: 2
      }
    },
    {
      breakpoint: 480,
      settings: {
        slidesToShow: 1,
        slidesToScroll: 1
      }
    }
  ]
}
export { settings }
