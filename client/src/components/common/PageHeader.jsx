// client/src/components/common/PageHeader.jsx
import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { usePageHeaderContext } from '../../context/PageHeaderContext';

export default function PageHeader({
  title,
  breadcrumbs = [],
  actions = null,
}) {
  const { setPageHeader, clearPageHeader } = usePageHeaderContext();

  React.useEffect(() => {
    setPageHeader({ title, breadcrumbs, actions });
    return () => clearPageHeader();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, JSON.stringify(breadcrumbs), actions]);

  return (
    <div className="sticky-header" role="region" aria-label="Page header">
      <div className="sticky-header-row">
        <div className="breadcrumbs" aria-label="Breadcrumb">
          {breadcrumbs?.map((bc, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={idx} className="crumb">
                {bc.to && !isLast ? (
                  <Link to={bc.to}>{bc.label}</Link>
                ) : (
                  <span>{bc.label}</span>
                )}
                {!isLast && <span className="crumb-sep">/</span>}
              </span>
            );
          })}
        </div>
        {actions && <div className="page-actions">{actions}</div>}
      </div>
      <h1 className="page-title">{title}</h1>
    </div>
  );
}

PageHeader.propTypes = {
  title: PropTypes.string.isRequired,
  breadcrumbs: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      to: PropTypes.string,
    })
  ),
  actions: PropTypes.node,
};
