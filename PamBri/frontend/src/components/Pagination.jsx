import React from 'react';
import './Pagination.css';

const Pagination = ({ pagination, onPageChange }) => {
    const { current_page, total_pages, has_prev, has_next } = pagination;

    if (total_pages <= 1) return null;

    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        
        if (total_pages <= maxVisible) {
            // Si on a 5 pages ou moins, on les affiche toutes
            for (let i = 1; i <= total_pages; i++) {
                pages.push(i);
            }
        } else {
            // Logique pour afficher les pages avec des ellipses
            if (current_page <= 3) {
                // Début: 1, 2, 3, 4, ..., last
                pages.push(1, 2, 3, 4, '...', total_pages);
            } else if (current_page >= total_pages - 2) {
                // Fin: 1, ..., last-3, last-2, last-1, last
                pages.push(1, '...', total_pages - 3, total_pages - 2, total_pages - 1, total_pages);
            } else {
                // Milieu: 1, ..., current-1, current, current+1, ..., last
                pages.push(1, '...', current_page - 1, current_page, current_page + 1, '...', total_pages);
            }
        }
        
        return pages;
    };

    return (
        <div className="pagination">
            <button 
                className="pagination-btn" 
                onClick={() => onPageChange(current_page - 1)}
                disabled={!has_prev}
            >
                ‹
            </button>
            
            <div className="pagination-numbers">
                {getPageNumbers().map((page, index) => (
                    page === '...' ? (
                        <span key={`ellipsis-${index}`} className="pagination-ellipsis">...</span>
                    ) : (
                        <button
                            key={page}
                            className={`pagination-number ${page === current_page ? 'active' : ''}`}
                            onClick={() => onPageChange(page)}
                        >
                            {page}
                        </button>
                    )
                ))}
            </div>
            
            <button 
                className="pagination-btn" 
                onClick={() => onPageChange(current_page + 1)}
                disabled={!has_next}
            >
                ›
            </button>
        </div>
    );
};

export default Pagination;
