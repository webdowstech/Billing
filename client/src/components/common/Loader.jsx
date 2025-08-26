// src/components/common/Loader.jsx
const Loader = () => {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
        fontSize: '1.2rem',
        fontWeight: '500',
      }}
    >
      🔄 Loading...
    </div>
  );
};

export default Loader;
