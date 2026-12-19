import React, { useState, useRef, useEffect } from "react";
import styles from "./Gallery.module.scss";

export type GalleryItemType = "image" | "video";

export interface GalleryImage {
  url: string;
  type?: GalleryItemType;
  posterUrl?: string;
  categoryId: string;
  title: string;
}

interface GalleryProps {
  images: GalleryImage[];
  activeCategory: string;
}

// Страховка: если поле type не заполнено в базе,
// вычисляем по расширению — mp4/webm/mov/m4v считаем видео
const detectType = (url: string): GalleryItemType =>
  /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url) ? "video" : "image";

export const Gallery = ({ images, activeCategory }: GalleryProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const [fullscreenIndex, setFullscreenIndex] = useState<number | null>(null);
  const [isInterfaceVisible, setIsInterfaceVisible] = useState(true);

  const touchStartX = useRef<number | null>(null);

  // Список с гарантированным типом — нужен и сетке, и лайтбоксу
  const items = images.map((img) => ({
    ...img,
    type: img.type ?? detectType(img.url),
  }));

  const updateScrollState = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      const isOverflowing = scrollWidth > clientWidth;

      setCanScrollLeft(isOverflowing && scrollLeft > 2);
      setCanScrollRight(
        isOverflowing && scrollLeft + clientWidth < scrollWidth - 2,
      );
    }
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    container.scrollLeft = 0;
    updateScrollState();

    const resizeObserver = new ResizeObserver(() => {
      updateScrollState();
    });

    resizeObserver.observe(container);
    Array.from(container.children).forEach((child) =>
      resizeObserver.observe(child),
    );

    return () => {
      resizeObserver.disconnect();
    };
  }, [images, activeCategory]);

  useEffect(() => {
    if (fullscreenIndex !== null) {
      document.body.style.overflow = "hidden";

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setFullscreenIndex(null);
        if (e.key === "ArrowRight") handleFullscreenNavigate("next");
        if (e.key === "ArrowLeft") handleFullscreenNavigate("prev");
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [fullscreenIndex, items.length]);

  useEffect(() => {
    if (fullscreenIndex === null) {
      setIsInterfaceVisible(true);
    }
  }, [fullscreenIndex]);

  const handleScroll = (direction: "left" | "right") => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const children = Array.from(container.children) as HTMLElement[];
    const containerCenter =
      container.getBoundingClientRect().left + container.clientWidth / 2;

    // Следующий — первый слайд, чей центр правее текущего центра вьюпорта
    // Предыдущий — последний слайд, чей центр левее
    const target =
      direction === "right" ?
        children.find((el) => {
          const rect = el.getBoundingClientRect();
          return rect.left + rect.width / 2 > containerCenter + 2;
        })
      : [...children].reverse().find((el) => {
          const rect = el.getBoundingClientRect();
          return rect.left + rect.width / 2 < containerCenter - 2;
        });

    if (!target) return;

    // Центрируем найденный слайд внутри контейнера
    const rect = target.getBoundingClientRect();
    const delta =
      rect.left +
      rect.width / 2 -
      (container.getBoundingClientRect().left + container.clientWidth / 2);
    container.scrollTo({
      left: container.scrollLeft + delta,
      behavior: "smooth",
    });
  };

  const handleFullscreenNavigate = (direction: "next" | "prev") => {
    if (fullscreenIndex === null) return;

    setIsInterfaceVisible(true);

    if (direction === "next") {
      setFullscreenIndex((prev) =>
        prev !== null && prev + 1 < items.length ? prev + 1 : 0,
      );
    } else {
      setFullscreenIndex((prev) =>
        prev !== null && prev - 1 >= 0 ? prev - 1 : items.length - 1,
      );
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;

    const touchEndX = e.changedTouches[0].clientX;
    const difference = touchStartX.current - touchEndX;
    const swipeThreshold = 50;

    if (Math.abs(difference) > swipeThreshold) {
      if (difference > 0) {
        handleFullscreenNavigate("next");
      } else {
        handleFullscreenNavigate("prev");
      }
    }

    touchStartX.current = null;
  };

  if (items.length === 0) return null;

  const currentItem = items[fullscreenIndex ?? 0];
  const isVideo = currentItem.type === "video";

  return (
    <div key={activeCategory} className={styles.gallery_wrapper}>
      <button
        className={`${styles.arrow_btn} ${styles.arrow_left} ${!canScrollLeft ? styles.btn_disabled : ""}`}
        onClick={() => handleScroll("left")}
        type="button"
      >
        ←
      </button>

      <div
        ref={scrollContainerRef}
        className={styles.gallery_container}
        onScroll={updateScrollState}
      >
        {items.map((item, index) => (
          <div
            key={index}
            className={styles.gallery_item}
            onClick={() => setFullscreenIndex(index)}
          >
            {item.type === "video" ?
              item.posterUrl ?
                // Есть постер — обложка из него
                <div className={styles.video_thumb}>
                  <img
                    src={item.posterUrl}
                    alt={item.title}
                    loading="lazy"
                    onLoad={updateScrollState}
                  />
                  <span className={styles.play_badge} aria-hidden="true" />
                </div>
                // Постера нет — показываем первый кадр самого видео:
                // preload="metadata" подтягивает кадр без загрузки всего файла
              : <div className={styles.video_thumb}>
                  <video
                    src={item.url}
                    muted
                    playsInline
                    preload="metadata"
                    onLoadedData={updateScrollState}
                  />
                  <span className={styles.play_badge} aria-hidden="true" />
                </div>

            : <img
                src={item.url}
                alt={item.title}
                loading="lazy"
                onLoad={updateScrollState}
              />
            }
          </div>
        ))}
      </div>

      <button
        className={`${styles.arrow_btn} ${styles.arrow_right} ${!canScrollRight ? styles.btn_disabled : ""}`}
        onClick={() => handleScroll("right")}
        type="button"
      >
        →
      </button>

      {fullscreenIndex !== null && (
        <div
          className={`${styles.fullscreen_overlay} ${!isInterfaceVisible ? styles.ui_hidden : ""}`}
          onClick={() => setFullscreenIndex(null)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          style={
            {
              "--ui-opacity": isInterfaceVisible ? "1" : "0",
              "--ui-pointer-events": isInterfaceVisible ? "auto" : "none",
            } as React.CSSProperties
          }
        >
          <div
            className={`${styles.fullscreen_counter} ${!isInterfaceVisible ? styles.ui_hidden : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            {fullscreenIndex + 1} / {items.length}
          </div>

          <button
            className={styles.close_btn}
            onClick={(e) => {
              e.stopPropagation();
              setFullscreenIndex(null);
            }}
            type="button"
            aria-label="Закрыть галерею"
          >
            <span />
            <span />
          </button>

          <button
            className={`${styles.lightbox_arrow} ${styles.lightbox_left} ${items.length <= 1 ? styles.hides_controls : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              handleFullscreenNavigate("prev");
            }}
            type="button"
            aria-label="Предыдущий кадр"
          >
            <span />
          </button>

          <div
            className={`${styles.fullscreen_content} ${!isInterfaceVisible ? styles.fullscreen_mode : ""}`}
          >
            {isVideo ?
              // key заставляет React перемонтировать плеер при каждом
              // переходе: предыдущее видео гарантированно останавливается
              <video
                key={currentItem.url}
                src={currentItem.url}
                poster={currentItem.posterUrl || undefined}
                controls
                autoPlay
                playsInline
                preload="metadata"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsInterfaceVisible((prev) => !prev);
                }}
              />
            : <img
                src={currentItem.url}
                alt={currentItem.title}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsInterfaceVisible((prev) => !prev);
                }}
              />
            }

            {currentItem.title && (
              <div
                className={styles.fullscreen_caption}
                onClick={(e) => e.stopPropagation()}
              >
                {currentItem.title}
              </div>
            )}
          </div>

          <button
            className={`${styles.lightbox_arrow} ${styles.lightbox_right} ${items.length <= 1 ? styles.hides_controls : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              handleFullscreenNavigate("next");
            }}
            type="button"
            aria-label="Следующий кадр"
          >
            <span />
          </button>
        </div>
      )}
    </div>
  );
};
