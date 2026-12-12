// NozzleTool.tsx — the "nozzles" editing tool of the /ship-editor hub: renders its two 2D
// panels (list panel bottom-left, inspector right) from the useNozzles hook result.
// The hub only mounts this component when the nozzles tool is active.

import type { useNozzles } from "./useNozzles";
import NozzlePanel from "./NozzlePanel";
import NozzleInspector from "./NozzleInspector";

type NozzleToolProps = {
  nozzles: ReturnType<typeof useNozzles>;
  shipLocked: boolean;
};

export default function NozzleTool({ nozzles, shipLocked }: NozzleToolProps) {
  return (
    <>
      {/* bottom-left panel: one clickable row per nozzle + the action buttons */}
      <NozzlePanel
        nozzles={nozzles.nozzlePoints}
        selectedIndex={nozzles.selectedNozzleIndex}
        shipLocked={shipLocked}
        onSelect={nozzles.setSelectedNozzleIndex}
        actions={{
          onDelete: nozzles.handleDeleteOneNozzle,
          onDeleteAll: nozzles.handleDeleteAllNozzles,
          testMode: nozzles.testMode,
          onToggleTestMode: nozzles.handleToggleTestMode,
          onCancel: nozzles.handleCancel,
          onSave: nozzles.handleSave,
          canSave: nozzles.canSave,
          saveStatus: nozzles.saveStatus,
        }}
      />
      {/* right-side inspector panel: follows the selected nozzle */}
      <NozzleInspector
        nozzle={nozzles.selectedNozzle}
        hasNozzles={nozzles.nozzlePoints.length > 0}
        shipLocked={shipLocked}
        onChange={nozzles.handleSelectedNozzleChange}
        onResetPosition={nozzles.handleResetSelectedNozzlePosition}
        onResetAxes={nozzles.handleResetSelectedNozzleAxes}
        onDelete={() => { if (nozzles.selectedNozzleIndex !== null) nozzles.handleDeleteOneNozzle(nozzles.selectedNozzleIndex); }}
      />
    </>
  );
}
