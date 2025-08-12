import React, { useState } from "react";
import { DownIcon } from "../../icons";

const Pagination = ({ currentPage, totalPages, onPageChange, pageGroupSize = 10 }) => {
    if (totalPages <= 1) return null;

    // Track the current page group (1 = pages 1–10, 2 = 11–20, etc.)
    const [pageGroup, setPageGroup] = useState(1);

    const handleClick = (page) => {
        if (page > 0 && page <= totalPages && page !== currentPage) {
            onPageChange(page);

            // If the clicked page is the last in the current group, go to next group
            if (page === pageGroup * pageGroupSize && page < totalPages) {
                setPageGroup(pageGroup + 1);
            }

            // If the clicked page is the first in the current group (when going backwards), go to prev group
            if (page === (pageGroup - 1) * pageGroupSize + 1 && page > 1) {
                setPageGroup(pageGroup - 1);
            }
        }
    };

    const renderPages = () => {
        let pages = [];
        let startPage = (pageGroup - 1) * pageGroupSize + 1;
        let endPage = Math.min(startPage + pageGroupSize - 1, totalPages);

        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <li key={i} className={`page-item ${currentPage === i ? "active" : ""}`}>
                    <button className="page-link" onClick={() => handleClick(i)}>
                        {i}
                    </button>
                </li>
            );
        }

        // Show forward ellipsis if more pages exist
        if (endPage < totalPages) {
            pages.push(
                <li key="dots" className="page-item disabled">
                    <span className="page-link">...</span>
                </li>
            );

            // Last page
            pages.push(
                <li
                    key={totalPages}
                    className={`page-item ${currentPage === totalPages ? "active" : ""}`}
                >
                    <button className="page-link" onClick={() => handleClick(totalPages)}>
                        {totalPages}
                    </button>
                </li>
            );
        }

        return pages;
    };

    return (
        <nav>
            <ul className="pagination justify-content-center m-0">
                {/* Previous */}
                <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                    <button className="page-link prev-Icon" onClick={() => handleClick(currentPage - 1)}>
                        <DownIcon />
                    </button>
                </li>

                {renderPages()}

                {/* Next */}
                <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                    <button className="page-link next-Icon" onClick={() => handleClick(currentPage + 1)}>
                        <DownIcon />
                    </button>
                </li>
            </ul>
        </nav>
    );
};

export default Pagination; 
