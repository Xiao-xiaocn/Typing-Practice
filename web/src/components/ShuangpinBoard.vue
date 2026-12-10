<script setup>
import { computed } from 'vue';

const props = defineProps({
  tokens: { type: Array, default: () => [] },
  typed: { type: Array, default: () => [] },
  index: { type: Number, default: 0 },
});

const densityClass = computed(() => {
  const count = props.tokens.length;
  if (count <= 20) return 'is-sparse';
  if (count <= 30) return 'is-medium';
  return 'is-dense';
});

// 21 字以上在桌面端按两行均衡排列，避免自然换行产生孤行
const columns = computed(() => {
  const count = props.tokens.length;
  return count > 20 ? Math.ceil(count / 2) : 0;
});

const items = computed(() => {
  let offset = 0;
  return props.tokens.map((token, tokenIndex) => {
    const start = offset;
    const spaceIndex = start + token.code.length;
    offset = spaceIndex + 1;
    const letters = Array.from(token.code).map((ch, letterIndex) => {
      const targetIndex = start + letterIndex;
      const typedChar = props.typed[targetIndex]?.char;
      const state =
        typedChar === undefined ? 'pending' : typedChar === ch ? 'correct' : 'wrong';
      return { ch, state, isCurrent: targetIndex === props.index };
    });
    const lastLetterIndex = start + token.code.length - 1;
    const done =
      props.index > spaceIndex ||
      (props.index === spaceIndex && props.typed[spaceIndex]?.correct);
    const active = props.index >= start && props.index <= spaceIndex;
    return {
      ...token,
      start,
      spaceIndex,
      letters,
      lastLetterIndex,
      active,
      done,
      index: tokenIndex,
    };
  });
});
</script>

<template>
  <div class="sp-board" :class="densityClass">
    <div class="sp-tiles" :style="columns ? { '--sp-cols': columns } : null">
      <div
        v-for="item in items"
        :key="item.start"
        class="sp-tile"
        :class="{ 'is-active': item.active, 'is-done': item.done }"
      >
        <span class="sp-pinyin">{{ item.pinyin }}</span>
        <span class="sp-char">{{ item.char }}</span>
        <span class="sp-code">
          <span
            v-for="(letter, li) in item.letters"
            :key="li"
            class="sp-letter"
            :class="[`is-${letter.state}`, { 'is-current': letter.isCurrent }]"
          >{{ letter.ch }}</span>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sp-board {
  width: 100%;
}

.sp-tiles {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 5px;
}

.sp-tile {
  position: relative;
  flex: 0 0 48px;
  min-width: 0;
  padding: 4px 4px 3px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: var(--tile-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  transition: border-color 0.2s var(--ease), background 0.2s var(--ease), transform 0.2s var(--ease);
}

.sp-tile.is-active {
  border-color: rgba(155, 140, 255, 0.55);
  background: var(--violet-soft);
  box-shadow: 0 8px 20px -16px rgba(155, 140, 255, 0.8);
}

.sp-tile.is-done {
  border-color: rgba(99, 216, 182, 0.3);
  background: var(--mint-soft);
}

.sp-pinyin {
  font-family: var(--font-mono);
  font-size: 7.5px;
  letter-spacing: 0.02em;
  color: var(--faint);
  line-height: 1.15;
  min-height: 9px;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
}

.sp-char {
  font-family: var(--font-display);
  font-size: 19px;
  line-height: 1.25;
  color: var(--text-soft);
  transition: color 0.2s ease;
}

.sp-tile.is-active .sp-char {
  color: var(--violet);
}

.sp-code {
  display: inline-flex;
  gap: 2px;
  font-family: var(--font-mono);
  font-size: 9px;
  line-height: 1.25;
  letter-spacing: 0.04em;
  color: var(--muted);
}

.sp-letter {
  min-width: 10px;
  text-align: center;
  border-radius: 2px;
  transition: color 0.12s ease, background 0.12s ease;
}

.sp-letter.is-correct {
  color: var(--mint);
}

.sp-letter.is-wrong {
  color: var(--coral);
  background: var(--coral-soft);
}

.sp-letter.is-current {
  color: #170f2e;
  background: var(--violet);
  box-shadow: 0 0 12px -2px rgba(155, 140, 255, 0.55);
}

/* 默认使用紧凑字块：优先保证所有编码在一屏内完整可见 */
.sp-board.is-sparse .sp-tile {
  flex-basis: 54px;
  padding: 3px 3px 2px;
  border-radius: 8px;
}

.sp-board.is-sparse .sp-pinyin {
  font-size: 7.5px;
  min-height: 8px;
}

.sp-board.is-sparse .sp-char {
  font-size: 20px;
}

.sp-board.is-sparse .sp-code {
  font-size: 9.5px;
  gap: 2px;
  margin-top: 1px;
}

.sp-board.is-sparse .sp-letter {
  min-width: 10px;
}

.sp-board.is-medium .sp-tile {
  flex-basis: 50px;
  padding: 3px 3px 2px;
}

.sp-board.is-medium .sp-pinyin {
  font-size: 7px;
  min-height: 8px;
}

.sp-board.is-medium .sp-char {
  font-size: 19px;
}

.sp-board.is-medium .sp-code {
  font-size: 9px;
}

.sp-board.is-medium .sp-letter {
  min-width: 10px;
}

.sp-board.is-dense .sp-tile {
  padding: 2px 3px;
}

.sp-board.is-dense .sp-pinyin {
  font-size: 7px;
  min-height: 8px;
}

.sp-board.is-dense .sp-char {
  font-size: 18px;
}

.sp-board.is-dense .sp-code {
  font-size: 8.5px;
}

.sp-board.is-dense .sp-letter {
  min-width: 9px;
}

@media (max-width: 640px) {
  .sp-board.is-sparse .sp-tile,
  .sp-board.is-medium .sp-tile,
  .sp-tile {
    flex-basis: 50px;
    padding: 2px 3px;
  }
  .sp-board.is-sparse .sp-pinyin,
  .sp-board.is-medium .sp-pinyin,
  .sp-pinyin {
    font-size: 7px;
    min-height: 8px;
  }
  .sp-board.is-sparse .sp-char,
  .sp-board.is-medium .sp-char,
  .sp-char {
    font-size: 18px;
  }
  .sp-board.is-sparse .sp-code,
  .sp-board.is-medium .sp-code,
  .sp-code {
    font-size: 9px;
    gap: 2px;
  }
}

/* 桌面端：小鹤字块铺满可用宽度，字号随视口放大 */
@media (min-width: 821px) {
  .sp-board.is-sparse .sp-tiles {
    flex-wrap: nowrap;
    gap: clamp(3px, 0.45vw, 6px);
  }

  .sp-board.is-sparse .sp-tile {
    flex: 1 1 0;
    max-width: 140px;
    padding: 5px 3px 4px;
    border-radius: 11px;
  }

  .sp-board.is-sparse .sp-pinyin {
    font-size: clamp(8px, 0.8vw, 12px);
    min-height: 10px;
  }

  .sp-board.is-sparse .sp-char {
    font-size: clamp(24px, 2.9vw, 46px);
    line-height: 1.2;
  }

  .sp-board.is-sparse .sp-code {
    font-size: clamp(10px, 1vw, 15px);
    gap: 2px;
    margin-top: 1px;
  }

  .sp-board.is-sparse .sp-letter {
    min-width: 0.9em;
  }

  .sp-board.is-medium .sp-tiles,
  .sp-board.is-dense .sp-tiles {
    display: grid;
    grid-template-columns: repeat(var(--sp-cols), minmax(0, 1fr));
    gap: 5px;
  }

  .sp-board.is-medium .sp-tile,
  .sp-board.is-dense .sp-tile {
    width: 100%;
    max-width: 120px;
    margin: 0 auto;
    padding: 3px 3px 2px;
  }

  .sp-board.is-medium .sp-pinyin {
    font-size: clamp(8px, 0.7vw, 9px);
    min-height: 9px;
  }

  .sp-board.is-medium .sp-char {
    font-size: clamp(19px, 1.8vw, 23px);
    line-height: 1.2;
  }

  .sp-board.is-medium .sp-code {
    font-size: clamp(9px, 0.8vw, 11px);
  }

  .sp-board.is-medium .sp-letter {
    min-width: 0.9em;
  }

  .sp-board.is-dense .sp-pinyin {
    font-size: clamp(7.5px, 0.65vw, 8.5px);
    min-height: 9px;
  }

  .sp-board.is-dense .sp-char {
    font-size: clamp(18px, 1.7vw, 22px);
    line-height: 1.2;
  }

  .sp-board.is-dense .sp-code {
    font-size: clamp(8.5px, 0.75vw, 10.5px);
  }

  .sp-board.is-dense .sp-letter {
    min-width: 0.85em;
  }
}

/* 中等高度：中型/密集关卡还可以再放大一档 */
@media (min-width: 821px) and (min-height: 681px) {
  .sp-board.is-sparse .sp-tile {
    max-width: 160px;
    padding: 6px 4px 5px;
    border-radius: 12px;
  }

  .sp-board.is-medium .sp-char {
    font-size: clamp(20px, 1.9vw, 27px);
  }

  .sp-board.is-dense .sp-char {
    font-size: clamp(19px, 1.75vw, 24px);
  }
}

/* 高度非常紧凑时收紧两行卡片，保证不出现练习区滚动条 */
@media (min-width: 821px) and (max-height: 680px) {
  .sp-board.is-medium .sp-tiles,
  .sp-board.is-dense .sp-tiles {
    gap: 4px;
  }

  .sp-board.is-medium .sp-tile,
  .sp-board.is-dense .sp-tile {
    padding: 2px 3px 1px;
  }

  .sp-board.is-medium .sp-char {
    font-size: clamp(18px, 2.8vw, 20.5px);
  }

  .sp-board.is-dense .sp-char {
    font-size: clamp(17px, 2.8vw, 20px);
  }
}

@media (min-width: 821px) and (max-height: 650px) {
  .sp-board.is-medium .sp-char {
    font-size: 18px;
  }

  .sp-board.is-dense .sp-char {
    font-size: 19px;
  }
}
</style>
