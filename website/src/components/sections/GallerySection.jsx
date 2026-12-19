import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, LayoutGroup, MotionConfig } from "framer-motion";
import { Maximize2, X, ChevronLeft, ChevronRight, Eye, Images } from "lucide-react";
import { GALLERY_ITEMS } from "../../data/academyData";

const categories = ["All", "Academy", "Classes", "Events", "Activities"];

// Silky-soft easing and critically damped spring presets
const SOFT_EASE = [0.22, 1, 0.36, 1];
const SOFT_LAYOUT_SPRING = {
  type: "spring",
  stiffness: 150,
  damping: 26,
  mass: 0.95
};
const SOFT_TAB_SPRING = {
  type: "spring",
  stiffness: 240,
  damping: 32,
  mass: 0.85
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 18,
    scale: 0.97
  },
  visible: (idx) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      opacity: { duration: 0.55, delay: Math.min(idx * 0.04, 0.24), ease: SOFT_EASE },
      y: { duration: 0.65, delay: Math.min(idx * 0.04, 0.24), ease: SOFT_EASE },
      scale: { duration: 0.6, delay: Math.min(idx * 0.04, 0.24), ease: SOFT_EASE },
      layout: SOFT_LAYOUT_SPRING
    }
  }),
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: {
      duration: 0.3,
      ease: SOFT_EASE
    }
  }
};

const photoVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? 28 : -28,
    scale: 0.985
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      opacity: { duration: 0.48, ease: SOFT_EASE },
      x: { duration: 0.58, ease: SOFT_EASE },
      scale: { duration: 0.58, ease: SOFT_EASE }
    }
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? -24 : 24,
    scale: 0.985,
    transition: {
      opacity: { duration: 0.38, ease: SOFT_EASE },
      x: { duration: 0.45, ease: SOFT_EASE },
      scale: { duration: 0.45, ease: SOFT_EASE }
    }
  })
};

// Helper to extract image list for any item (supporting single 'image' or multi-photo 'images' array)
const getItemImages = (item) => {
  if (!item) return [];
  if (Array.isArray(item.images) && item.images.length > 0) {
    return item.images;
  }
  return item.image ? [item.image] : [];
};

export const GallerySection = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);

  const filteredItems = activeCategory === "All"
    ? GALLERY_ITEMS
    : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const currentItem = selectedImageIndex !== null ? filteredItems[selectedImageIndex] : null;
  const currentImages = currentItem ? getItemImages(currentItem) : [];

  const handleOpenItem = (idx) => {
    setSlideDirection(1);
    setSelectedImageIndex(idx);
    setActivePhotoIndex(0);
  };

  const handleClose = useCallback(() => {
    setSelectedImageIndex(null);
    setActivePhotoIndex(0);
  }, []);

  // Cycle to next photo in active album, or next item if single image
  const handleNextPhoto = useCallback(() => {
    if (selectedImageIndex === null || !currentItem) return;
    setSlideDirection(1);
    if (currentImages.length > 1) {
      setActivePhotoIndex((prev) => (prev + 1) % currentImages.length);
    } else {
      setSelectedImageIndex((prev) => (prev + 1) % filteredItems.length);
      setActivePhotoIndex(0);
    }
  }, [selectedImageIndex, currentItem, currentImages.length, filteredItems.length]);

  // Cycle to prev photo in active album, or prev item if single image
  const handlePrevPhoto = useCallback(() => {
    if (selectedImageIndex === null || !currentItem) return;
    setSlideDirection(-1);
    if (currentImages.length > 1) {
      setActivePhotoIndex((prev) => (prev - 1 + currentImages.length) % currentImages.length);
    } else {
      setSelectedImageIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      setActivePhotoIndex(0);
    }
  }, [selectedImageIndex, currentItem, currentImages.length, filteredItems.length]);

  // Navigate between gallery items
  const handleNextItem = useCallback(() => {
    if (selectedImageIndex === null) return;
    setSlideDirection(1);
    setSelectedImageIndex((prev) => (prev + 1) % filteredItems.length);
    setActivePhotoIndex(0);
  }, [selectedImageIndex, filteredItems.length]);

  const handlePrevItem = useCallback(() => {
    if (selectedImageIndex === null) return;
    setSlideDirection(-1);
    setSelectedImageIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    setActivePhotoIndex(0);
  }, [selectedImageIndex, filteredItems.length]);

  const handleSelectThumb = (thumbIdx) => {
    if (thumbIdx === activePhotoIndex) return;
    setSlideDirection(thumbIdx > activePhotoIndex ? 1 : -1);
    setActivePhotoIndex(thumbIdx);
  };

  // Preload adjacent album & item photos when lightbox is open so transitions stay butter-smooth
  useEffect(() => {
    if (selectedImageIndex === null || !currentItem) return;
    const urlsToPreload = new Set();

    // All photos in current album
    currentImages.forEach((url) => {
      if (url) urlsToPreload.add(url);
    });

    // First photos of neighboring items
    const nextIdx = (selectedImageIndex + 1) % filteredItems.length;
    const prevIdx = (selectedImageIndex - 1 + filteredItems.length) % filteredItems.length;
    const nextImgs = getItemImages(filteredItems[nextIdx]);
    const prevImgs = getItemImages(filteredItems[prevIdx]);
    if (nextImgs[0]) urlsToPreload.add(nextImgs[0]);
    if (prevImgs[0]) urlsToPreload.add(prevImgs[0]);

    urlsToPreload.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, [selectedImageIndex, currentItem, currentImages, filteredItems]);

  // Lock body scroll softly while lightbox is open
  useEffect(() => {
    if (selectedImageIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedImageIndex]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (selectedImageIndex === null) return;
      if (e.key === "Escape") handleClose();
      if (e.key === "ArrowRight") handleNextPhoto();
      if (e.key === "ArrowLeft") handlePrevPhoto();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedImageIndex, handleClose, handleNextPhoto, handlePrevPhoto]);

  return (
    <MotionConfig reducedMotion="user">
      <section id="gallery" className="py-24 relative overflow-hidden">
        <LayoutGroup id="academy-gallery">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.7, ease: SOFT_EASE }}
              className="text-center max-w-3xl mx-auto mb-12 sm:mb-14"
            >
              <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#12366B] dark:text-blue-300">
                Academy Glimpses
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#071A3D] dark:text-white mt-2 mb-3 sm:mb-4">
                Academy Gallery & Learning Artifacts
              </h2>
              <p className="text-sm sm:text-base text-[#475569] dark:text-slate-100 font-medium">
                Explore moments, official seminars, pedagogical designs, and classroom experiences at Vasakal Academy.
              </p>

              {/* Category Filter Tabs with smooth sliding active indicator */}
              <div className="flex flex-wrap justify-center gap-2 mt-6 sm:mt-8">
                {categories.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <motion.button
                      key={cat}
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ duration: 0.28, ease: SOFT_EASE }}
                      onClick={() => {
                        setActiveCategory(cat);
                        setSelectedImageIndex(null);
                        setActivePhotoIndex(0);
                      }}
                      className={`relative px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer border transition-[color,border-color,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive
                          ? "text-white dark:text-[#071A3D] border-transparent bg-transparent"
                          : "bg-white/90 dark:bg-[#0d2857] border-[#DCE3EC] dark:border-blue-500/25 shadow-sm hover:shadow-md text-[#475569] dark:text-slate-100 hover:text-[#071A3D] dark:hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeGalleryCategoryPill"
                          transition={SOFT_TAB_SPRING}
                          className="absolute -inset-px bg-[#071A3D] dark:bg-white shadow-md rounded-xl"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            {/* Gallery Grid */}
            <motion.div
              layout
              transition={{ layout: SOFT_LAYOUT_SPRING }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredItems.map((item, idx) => {
                  const itemImages = getItemImages(item);
                  const hasMultiple = itemImages.length > 1;

                  return (
                    <motion.div
                      key={item.id}
                      layout="position"
                      custom={idx}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      transition={{ layout: SOFT_LAYOUT_SPRING }}
                      className="will-change-transform"
                    >
                      {/* Inner glass-card separated from Framer motion.div so CSS transitions never fight layout/transform */}
                      <div
                        className="group relative glass-card h-full overflow-hidden cursor-pointer flex flex-col transition-[transform,box-shadow,border-color,background-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5"
                        onClick={() => handleOpenItem(idx)}
                      >
                        {/* Image Box */}
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100 dark:bg-navy-900">
                          <img
                            src={itemImages[0]}
                            alt={item.title}
                            className="w-full h-full object-cover object-top will-change-transform transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                            loading="lazy"
                            decoding="async"
                          />

                          {/* Overlay on hover */}
                          <div className="absolute inset-0 bg-[#071A3D]/45 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center justify-center z-10">
                            <div className="px-4 py-2.5 rounded-full bg-white/95 text-[#071A3D] shadow-xl transform translate-y-3 scale-95 opacity-0 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center gap-1.5 font-bold text-xs">
                              <Eye className="w-4 h-4" />
                              <span>{hasMultiple ? `View Album (${itemImages.length})` : "View Image"}</span>
                            </div>
                          </div>

                          {/* Album Badge for Multi-photo Items (Events / Activities) */}
                          {hasMultiple && (
                            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-blue-600/90 backdrop-blur-md text-white text-[11px] font-bold border border-white/20 shadow-md flex items-center gap-1.5 z-10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
                              <Images className="w-3.5 h-3.5" />
                              <span>{itemImages.length} Photos</span>
                            </div>
                          )}

                          {/* Category Pill */}
                          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-[11px] font-semibold border border-white/20 z-10 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-black/80">
                            {item.category}
                          </div>

                          {/* Photo Dots Indicator if multiple photos */}
                          {hasMultiple && (
                            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-xs z-10 pointer-events-none transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                              {itemImages.map((_, dotIdx) => (
                                <span
                                  key={dotIdx}
                                  className={`h-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                    dotIdx === 0 ? "bg-white w-2.5" : "bg-white/40 w-1.5"
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Caption */}
                        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="text-sm sm:text-base font-bold text-[#071A3D] dark:text-white mb-1 font-heading line-clamp-1 transition-colors duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-blue-700 dark:group-hover:text-blue-200">
                              {item.title}
                            </h3>
                            <p className="text-xs text-[#475569] dark:text-slate-100 leading-relaxed line-clamp-2">
                              {item.description}
                            </p>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-navy-700/60 text-[11px] text-blue-600 dark:text-blue-300 font-bold flex items-center justify-between">
                            {hasMultiple ? (
                              <span className="flex items-center gap-1.5">
                                <Images className="w-3.5 h-3.5" />
                                <span>View {itemImages.length} Photos Album</span>
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <span>Click to expand</span>
                                <Maximize2 className="w-3 h-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5" />
                              </span>
                            )}
                            <Maximize2 className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </div>
        </LayoutGroup>

        {/* Lightbox Modal with Silky Crossfade & Multi-photo Support */}
        <AnimatePresence>
          {selectedImageIndex !== null && currentItem && (
            <motion.div
              key="gallery-lightbox-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42, ease: SOFT_EASE }}
              className="fixed inset-0 z-50 bg-black/88 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
              onClick={handleClose}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 14 }}
                transition={{ duration: 0.48, ease: SOFT_EASE }}
                className="relative max-w-5xl w-full max-h-[96vh] flex flex-col items-center my-auto will-change-transform"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Close Button */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ duration: 0.25, ease: SOFT_EASE }}
                  onClick={handleClose}
                  aria-label="Close modal"
                  className="absolute -top-11 right-0 sm:right-1 text-white/80 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] z-30 cursor-pointer"
                >
                  <X className="w-6 h-6 sm:w-7 sm:h-7" />
                </motion.button>

                {/* Prev Gallery Item Button (desktop sides) */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, x: -2 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ duration: 0.28, ease: SOFT_EASE }}
                  onClick={handlePrevItem}
                  aria-label="Previous gallery item"
                  title="Previous item"
                  className="hidden lg:flex absolute -left-14 top-1/2 -translate-y-1/2 text-white/80 hover:text-white bg-black/55 hover:bg-black/85 p-3 rounded-full backdrop-blur-xs transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] z-20 cursor-pointer border border-white/10"
                >
                  <ChevronLeft className="w-6 h-6" />
                </motion.button>

                {/* Next Gallery Item Button (desktop sides) */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, x: 2 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ duration: 0.28, ease: SOFT_EASE }}
                  onClick={handleNextItem}
                  aria-label="Next gallery item"
                  title="Next item"
                  className="hidden lg:flex absolute -right-14 top-1/2 -translate-y-1/2 text-white/80 hover:text-white bg-black/55 hover:bg-black/85 p-3 rounded-full backdrop-blur-xs transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] z-20 cursor-pointer border border-white/10"
                >
                  <ChevronRight className="w-6 h-6" />
                </motion.button>

                {/* Main Photo Display Area — fixed smooth stage for overlapping crossfade */}
                <div className="relative w-full h-[54vh] sm:h-[64vh] lg:h-[68vh] flex items-center justify-center overflow-hidden rounded-2xl bg-black/60 border border-white/10 shadow-2xl">
                  <AnimatePresence initial={false} custom={slideDirection} mode="popLayout">
                    <motion.img
                      key={`${currentItem.id}-${activePhotoIndex}`}
                      custom={slideDirection}
                      variants={photoVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      src={currentImages[activePhotoIndex] || currentItem.image}
                      alt={`${currentItem.title} - photo ${activePhotoIndex + 1}`}
                      decoding="async"
                      className="absolute inset-0 m-auto max-h-full max-w-full object-contain will-change-transform select-none"
                    />
                  </AnimatePresence>

                  {/* Photo album navigation arrows overlay on the image */}
                  {currentImages.length > 1 && (
                    <>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.08, x: -1 }}
                        whileTap={{ scale: 0.94 }}
                        transition={{ duration: 0.25, ease: SOFT_EASE }}
                        onClick={handlePrevPhoto}
                        aria-label="Previous photo in album"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-xs transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] z-10 cursor-pointer shadow-lg border border-white/10"
                      >
                        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.08, x: 1 }}
                        whileTap={{ scale: 0.94 }}
                        transition={{ duration: 0.25, ease: SOFT_EASE }}
                        onClick={handleNextPhoto}
                        aria-label="Next photo in album"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-xs transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] z-10 cursor-pointer shadow-lg border border-white/10"
                      >
                        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                      </motion.button>

                      {/* Album Photo Counter Badge */}
                      <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-xs font-semibold border border-white/20 z-10 flex items-center gap-1.5 shadow-md">
                        <Images className="w-3.5 h-3.5 text-blue-400" />
                        <span>Photo {activePhotoIndex + 1} of {currentImages.length}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Thumbnail Strip for Multi-photo Albums */}
                <AnimatePresence initial={false}>
                  {currentImages.length > 1 && (
                    <motion.div
                      key={`thumbs-${currentItem.id}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.35, ease: SOFT_EASE }}
                      className="w-full mt-2.5 flex items-center justify-center gap-2 overflow-x-auto py-1.5 px-2 scrollbar-none"
                    >
                      {currentImages.map((imgUrl, thumbIdx) => {
                        const isThumbActive = thumbIdx === activePhotoIndex;
                        return (
                          <button
                            key={thumbIdx}
                            type="button"
                            onClick={() => handleSelectThumb(thumbIdx)}
                            aria-label={`Switch to photo ${thumbIdx + 1}`}
                            className={`relative w-14 h-10 sm:w-16 sm:h-12 rounded-lg overflow-hidden shrink-0 cursor-pointer transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              isThumbActive
                                ? "scale-105 opacity-100"
                                : "opacity-50 hover:opacity-90"
                            }`}
                          >
                            <img
                              src={imgUrl}
                              alt={`Thumbnail ${thumbIdx + 1}`}
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                            <span
                              className={`absolute inset-0 rounded-lg border-2 pointer-events-none transition-[border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                isThumbActive
                                  ? "border-blue-400 shadow-[inset_0_0_0_1px_rgba(96,165,250,0.4)]"
                                  : "border-white/20 hover:border-white/45"
                              }`}
                            />
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Lightbox Caption & Controls */}
                <div className="w-full mt-3 p-3.5 sm:p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={`caption-${currentItem.id}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.35, ease: SOFT_EASE }}
                      >
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/30 border border-blue-400/40 text-blue-100 font-semibold">
                            {currentItem.category}
                          </span>
                          {currentImages.length > 1 && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-medium">
                              Album: {activePhotoIndex + 1} / {currentImages.length} photos
                            </span>
                          )}
                          <span className="text-xs text-slate-300">
                            Item {selectedImageIndex + 1} of {filteredItems.length}
                          </span>
                        </div>
                        <h4 className="text-sm sm:text-base font-bold text-white truncate">
                          {currentItem.title}
                        </h4>
                        <p className="text-xs text-slate-200 mt-0.5 line-clamp-2">
                          {currentItem.description}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Mobile / Quick Prev & Next Item Switchers */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.25, ease: SOFT_EASE }}
                      onClick={handlePrevItem}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center gap-1 cursor-pointer"
                      title="Previous Item"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev Item</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.25, ease: SOFT_EASE }}
                      onClick={handleNextItem}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center gap-1 cursor-pointer"
                      title="Next Item"
                    >
                      <span>Next Item</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
};
