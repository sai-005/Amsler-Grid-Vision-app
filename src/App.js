import React from "react";
import AmslerGrid from "./AmslerGrid";
import   "./App.css"
function App() {
  return (
    <div className="App" style={{ textAlign: "center" }}>
      {/* <h1 style={{ margin: "20px 0", fontSize: "28px" }}>
        Amsler Grid Vision Test
      </h1> */}
      <AmslerGrid />
    </div>
  );
}

export default App;
