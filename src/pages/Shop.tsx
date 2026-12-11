import { Link } from 'react-router';
import { BoardFrame } from '../components/BoardFrame';
import { Icon, Pixel } from '../components/Icons';
import { boards, ownsBoard, xpPerHit } from '../shop';
import type { Board, BoardCollection } from '../shop';

interface ShopProps {
  balance: number;
  collection: BoardCollection;
  onEquip: (board: Board) => void;
}

export function Shop({ balance, collection, onEquip }: ShopProps) {
  return (
    <section className="shop" aria-labelledby="shop-heading">
      <div className="shop-heading">
        <div>
          <h2 id="shop-heading">Practice boards</h2>
          <p>Each correct answer earns {xpPerHit} XP. <Link to="/practice">Go to practice <Icon name="arrow" size={14} /></Link></p>
        </div>
        <span className="shop-balance" role="status">
          <Pixel name="coin" size={24} /> {balance.toLocaleString()} XP available
        </span>
      </div>
      <div className="board-shelf">
        {boards.map(board => {
          const equipped = board.id === collection.equipped;
          const owned = ownsBoard(collection, board.id);
          const shortfall = owned ? 0 : Math.max(0, board.price - balance);
          const action = equipped ? 'Equipped' : owned ? 'Equip' : shortfall ? `Need ${shortfall} more XP` : 'Buy & equip';
          const canBuy = !owned && shortfall === 0;
          const buttonLabel = `${board.name}, ${action}${canBuy ? ` for ${board.price} XP` : ''}`;
          return (
            <article key={board.id} className="panel board-card" aria-labelledby={`title-${board.id}`}>
              <BoardFrame board={board.id} preview />
              <div className="board-card-info">
                <h3 id={`title-${board.id}`}>{board.name}</h3>
                <p>{board.id === 'classic' ? 'Starter board' : owned ? 'Owned' : <><Pixel name="coin" size={16} /> {board.price} XP</>}</p>
                <button type="button" className={canBuy ? 'primary-btn' : 'secondary-btn'}
                  aria-label={buttonLabel} aria-disabled={equipped || undefined} disabled={shortfall > 0}
                  onClick={() => onEquip(board)}>
                  {equipped && <Icon name="check" size={16} />} {action}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
