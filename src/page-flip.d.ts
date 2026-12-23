/** Types for the parts of page-flip (StPageFlip, MIT) the story reader uses. The package ships no types. */
declare module 'page-flip/dist/js/page-flip.module.js' {
  export type FlipEvent<T = unknown> = { data: T; object: PageFlip }
  export type PageFlipSettings = {
    width: number
    height: number
    size?: 'fixed' | 'stretch'
    minWidth?: number
    maxWidth?: number
    minHeight?: number
    maxHeight?: number
    startPage?: number
    drawShadow?: boolean
    flippingTime?: number
    usePortrait?: boolean
    startZIndex?: number
    autoSize?: boolean
    maxShadowOpacity?: number
    showCover?: boolean
    mobileScrollSupport?: boolean
    clickEventForward?: boolean
    useMouseEvents?: boolean
    swipeDistance?: number
    showPageCorners?: boolean
    disableFlipByClick?: boolean
  }
  export class PageFlip {
    constructor(element: HTMLElement, settings: PageFlipSettings)
    loadFromHTML(items: HTMLElement[]): void
    updateFromHtml(items: HTMLElement[]): void
    destroy(): void
    update(): void
    flipNext(corner?: 'top' | 'bottom'): void
    flipPrev(corner?: 'top' | 'bottom'): void
    flip(page: number, corner?: 'top' | 'bottom'): void
    turnToPage(page: number): void
    getPageCount(): number
    getCurrentPageIndex(): number
    getOrientation(): 'portrait' | 'landscape'
    getState(): 'user_fold' | 'fold_corner' | 'flipping' | 'read'
    getSettings(): Required<PageFlipSettings>
    on(event: 'flip', cb: (e: FlipEvent<number>) => void): PageFlip
    on(event: 'changeState', cb: (e: FlipEvent<'user_fold' | 'fold_corner' | 'flipping' | 'read'>) => void): PageFlip
    on(event: 'changeOrientation', cb: (e: FlipEvent<'portrait' | 'landscape'>) => void): PageFlip
    on(event: 'init' | 'update', cb: (e: FlipEvent<{ page: number; mode: 'portrait' | 'landscape' }>) => void): PageFlip
    off(event: string): void
  }
}
