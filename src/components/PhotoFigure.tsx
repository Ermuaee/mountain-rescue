'use client';
import { useState } from 'react';
import { photoPage, photoSrc, type Photo } from '@/lib/photos';
import { useApp } from './AppProvider';

/** Фото с обязательной подписью автора и лицензии. Если картинка не загрузилась (офлайн) — блок скрывается. */
export function PhotoFigure({ photo, className = '', width = 1280, showCaption = true, priority = false, children }: {
  photo: Photo; className?: string; width?: 960 | 1280 | 1920; showCaption?: boolean; priority?: boolean; children?: React.ReactNode;
}) {
  const { lang } = useApp();
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <figure className={`relative overflow-hidden bg-forest-800 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoSrc(photo, width)}
        alt={photo.caption[lang]}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/10 to-transparent" />
      {children}
      <figcaption className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-3 p-3">
        {showCaption ? <span className="text-sm font-semibold text-snow">{photo.caption[lang]}</span> : <span />}
        <a href={photoPage(photo)} target="_blank" rel="noreferrer" className="shrink-0 rounded bg-forest-950/70 px-1.5 py-0.5 text-[10px] text-graphite-300 hover:text-snow">
          {photo.author} · {photo.license}
        </a>
      </figcaption>
    </figure>
  );
}
