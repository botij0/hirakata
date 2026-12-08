import type { ReactNode, RefObject } from 'react';
import type { BoardId } from '../shop';
import { Pixel } from './Icons';

type BoardFrameProps = { board: BoardId } & (
  | { preview: true }
  | { preview?: false; boardRef: RefObject<HTMLDivElement | null>; label: string; children: ReactNode }
);

export function BoardFrame(props: BoardFrameProps) {
  const { board, preview } = props;
  return (
    <div className={preview ? 'character-board board-preview' : 'character-board'} data-board={board}
      {...(preview ? { 'aria-hidden': true } : {
        id: 'round-focus', tabIndex: -1, ref: props.boardRef, 'aria-label': props.label,
      })}>
      <i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" />
      {(preview || board !== 'classic') && (
        <span className="board-charm"><Pixel name={board === 'classic' ? 'joystick' : board} size={preview ? 64 : 28} /></span>
      )}
      {!preview && props.children}
    </div>
  );
}
