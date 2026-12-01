// Utilitaire CRA : collecte les metriques Web Vitals quand une fonction de rappel est fournie.
const reportWebVitals = onPerfEntry => {
  // Charge dynamiquement web-vitals et transmet chaque metrique au callback.
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(onPerfEntry);
      getFID(onPerfEntry);
      getFCP(onPerfEntry);
      getLCP(onPerfEntry);
      getTTFB(onPerfEntry);
    });
  }
};

export default reportWebVitals;
