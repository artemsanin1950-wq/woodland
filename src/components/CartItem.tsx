import { useMemo, useState } from 'react'
import type { CartItem as CartItemModel } from '../lib/models'
import { bestAnalog, getProductById } from '../lib/catalog'

function calcTotal(unitPrice: number, defaultGrams: number, grams: number) {
  const ratio = grams / defaultGrams
  return Math.round(unitPrice * ratio * 100) / 100
}

export default function CartItem({
  item,
  onChange,
}: {
  item: CartItemModel
  onChange: (next: CartItemModel) => void
}) {
  const [query, setQuery] = useState('')
  const product = useMemo(() => getProductById(item.productId), [item.productId])
  const currentLabel = product?.name ?? item.name

  const onReplace = () => {
    const analog = bestAnalog(query || currentLabel, item.productId)
    if (!analog) return

    const totalPrice = calcTotal(analog.unitPrice, analog.defaultGrams, item.grams)
    onChange({
      productId: analog.id,
      name: analog.name,
      grams: item.grams,
      unitPrice: analog.unitPrice,
      totalPrice,
    })
    setQuery('')
  }

  return (
    <div className="cardGlass p-3 mb-3">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <div className="fw-bold">{item.name}</div>
          <div className="small text-white-50 mt-1">
            Граммовка: <span className="text-white">{item.grams} г</span>
          </div>
        </div>
        <div className="text-end">
          <div className="fw-semibold">{item.totalPrice.toFixed(2)} ₽</div>
          <div className="small text-white-50 mt-1">за позицию</div>
        </div>
      </div>

      <div className="mt-3">
        <div className="small text-white-50 mb-2">Замена на аналог (нечеткий поиск)</div>
        <div className="d-flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="form-control"
            placeholder="Например: тофу / курица / рис..."
          />
          <button className="btn btn-outline-light" onClick={onReplace} title="Заменить">
            Заменить
          </button>
        </div>
        <div className="small text-white-50 mt-2">
          Текущий: <span className="text-white">{currentLabel}</span>
        </div>
      </div>
    </div>
  )
}

