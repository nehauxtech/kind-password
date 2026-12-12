import { useState } from 'react'

// Keeps the outgoing content on screen while it fades out,
// and fades the new content in on top of it.
export default function CrossFade({ k, children, className = '' }) {
  const [layers, setLayers] = useState([{ k, node: children, leaving: false }])
  const top = layers[layers.length - 1]

  if (top.k !== k) {
    setLayers([{ ...top, leaving: true }, { k, node: children, leaving: false }])
  }

  return (
    <div className={`xfade ${className}`}>
      {layers.map((layer) => (
        <div
          key={layer.k}
          className={`xfade-layer ${layer.leaving ? 'is-out' : 'is-in'}`}
          onAnimationEnd={
            layer.leaving
              ? () => setLayers((ls) => ls.filter((l) => l !== layer))
              : undefined
          }
        >
          {layer.leaving ? layer.node : children}
        </div>
      ))}
    </div>
  )
}
