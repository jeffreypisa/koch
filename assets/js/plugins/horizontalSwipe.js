// Trackpads send a series of wheel events, including momentum after the fingers lift.
export function horizontalSwipe(surface, canStep, step) {
    let lastEvent = -Infinity;
    let distance = 0;
    let stepped = false;

    const onWheel = event => {
        if (event.defaultPrevented || event.ctrlKey || !event.cancelable ||
            Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;

        if (event.timeStamp - lastEvent > 160) {
            distance = 0;
            stepped = false;
        }
        const direction = Math.sign(event.deltaX);
        if (!stepped && !canStep(direction)) return;

        lastEvent = event.timeStamp;
        event.preventDefault();
        if (stepped) return;

        distance += event.deltaX * (event.deltaMode === 0 ? 1 : 24);
        if (Math.abs(distance) < 24 || !canStep(Math.sign(distance))) return;
        stepped = true;
        step(Math.sign(distance));
    };
    surface.addEventListener('wheel', onWheel, { passive: false });
    return () => surface.removeEventListener('wheel', onWheel);
}

export function swipeSwiper(swiper, afterStep) {
    const canStep = direction => {
        const forward = (direction > 0) !== swiper.rtlTranslate;
        return swiper.enabled && !swiper.isLocked && !swiper.animating &&
            (swiper.params.loop || swiper.params.rewind || (forward ? !swiper.isEnd : !swiper.isBeginning));
    };
    const remove = horizontalSwipe(swiper.el, canStep, direction => {
        const forward = (direction > 0) !== swiper.rtlTranslate;
        if (forward) swiper.slideNext();
        else swiper.slidePrev();
        afterStep?.();
    });
    swiper.on('destroy', remove);
}
