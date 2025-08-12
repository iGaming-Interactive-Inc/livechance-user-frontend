import React, { useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";


const promoCards = [
    {
        category: "Promotion",
        title: "25,000 Blue Chips Promo",
        description: "Win a share of 25,000 Blue Chips this week. Enter now!",
        image: "/assets/images/banner/banner.png", // replace with actual image path
        buttonText: "Learn More",
        className: "green-chip",
    },
    {
        category: "Blue Chips",
        title: "Earn Free Blue Chips",
        description: "Earn free Blue Chips daily.",
        image: "/assets/images/banner/banner.png",// replace with actual image path
        buttonText: "Learn More",
        className: "red-chip",
    },
    {
        category: "Events",
        title: "Livestream Event has Started!",
        description: "Enter the event now to see many ways to win!",
        image: "/assets/images/banner/banner1.png",// replace with actual image path
        buttonText: "Learn More",
        className: "live-chip",
    }
];


const EmblaSlider = () => {
    const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

    const scrollPrev = useCallback(() => {
        if (emblaApi) emblaApi.scrollPrev();
    }, [emblaApi]);

    const scrollNext = useCallback(() => {
        if (emblaApi) emblaApi.scrollNext();
    }, [emblaApi]);

    return (
        <div className="embla">
            {/* Viewport */}
            <div className="embla__viewport" ref={emblaRef}>
                <div className="embla__container">
                    {promoCards.map((card, index) => (
                        <div className="embla__slide" key={index}>
                            <div className={`embla__slide__inner d-flex ${card.className}`}>
                                <div className="promo-card">
                                    <span className="promo-category">{card.category}</span>
                                    <h5 className="promo-heading">{card.title}</h5>
                                    <p className="promo-description">{card.description}</p>
                                    <button className="learn-more">{card.buttonText}</button>
                                </div>
                                <div>
                                    <img
                                        src={card.image}
                                        alt={card.title}
                                        className="img-fluid my-3"
                                        style={{ maxHeight: "80px" }}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            {promoCards.length > 3 && (
                <div className="d-flex justify-content-center mt-3">
                    <button className="btn btn-primary me-2" onClick={scrollPrev}>
                        Prev
                    </button>
                    <button className="btn btn-primary" onClick={scrollNext}>
                        Next
                    </button>
                </div>
            )}
        </div>

    );
};

export default EmblaSlider;
