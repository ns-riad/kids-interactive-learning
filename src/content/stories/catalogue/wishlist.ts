/** The six class wish lists joined, in class order (no Vite features, so scripts can import it too). */
import type { StoryBook } from '../types'
import { wishlist as c0 } from './c0'
import { wishlist as c1 } from './c1'
import { wishlist as c2 } from './c2'
import { wishlist as c3 } from './c3'
import { wishlist as c4 } from './c4'
import { wishlist as c5 } from './c5'

export const wishlist: StoryBook[] = [...c0, ...c1, ...c2, ...c3, ...c4, ...c5]
