const AccessDenied = () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '80vh',
        textAlign: 'center',
        padding: '2rem',
        background: '#f8f9fa',
        color: '#333',
      }}
    >
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#dc3545' }}>
        🚫 Access Denied
      </h1>
      <p style={{ fontSize: '1.1rem', marginBottom: '2rem' }}>
        You do not have permission to access this page.
      </p>
      <a
        href="/"
        style={{
          padding: '0.6rem 1.2rem',
          backgroundColor: '#007bff',
          color: '#fff',
          borderRadius: '5px',
          textDecoration: 'none',
          fontWeight: 'bold',
        }}
      >
        Go Back Home
      </a>
    </div>
  );
};

export default AccessDenied;
