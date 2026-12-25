import { AfterViewInit, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, OnDestroy, signal, viewChild } from '@angular/core';
import { ICONS } from '../../constants/icons';

/** Part de la vidéo qui doit être à l'écran pour lancer la lecture. */
const VISIBLE_RATIO = 0.25;

/**
 * Vidéo de présentation des modes de jeu, muette et en boucle.
 * Elle n'est téléchargée et lue que lorsqu'elle est visible à l'écran.
 */
@Component({
  selector: 'app-promo-video',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './promo-video.component.html',
})
export class PromoVideoComponent implements AfterViewInit, OnDestroy {
  protected readonly ICONS = ICONS;
  protected readonly isPlaying = signal(false);

  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private observer?: IntersectionObserver;
  /** Faux si le joueur a mis en pause, ou s'il préfère limiter les animations. */
  private autoplay = !globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(entries => {
      const isVisible = entries[entries.length - 1].intersectionRatio >= VISIBLE_RATIO;
      if (!isVisible) this.video().nativeElement.pause();
      else if (this.autoplay) this.play();
    }, { threshold: VISIBLE_RATIO });
    this.observer.observe(this.video().nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  /** Lance ou met en pause la vidéo. Le choix du joueur est conservé pendant le défilement. */
  toggle(): void {
    this.autoplay = !this.isPlaying();
    if (this.autoplay) this.play();
    else this.video().nativeElement.pause();
  }

  /** Le navigateur peut refuser la lecture (économie d'énergie, par exemple) : l'affiche et le bouton restent alors en place. */
  private play(): void {
    this.video().nativeElement.play().catch(() => undefined);
  }
}
