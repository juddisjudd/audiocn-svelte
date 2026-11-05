<script lang="ts">
	import { LcdDisplay } from "#lib/components/ui/lcd-display/index.js";
	import {
		LcdMeter,
		LcdMeterBar,
		LcdMeterChannel,
		LcdMeterLabel,
		LcdMeterTrack,
		LcdMeterValue,
	} from "./index.js";
</script>

<LcdDisplay>
	<LcdMeter
		aria-label="Program"
		channels={[
			{ peakDb: -6, rmsDb: -12 },
			{ peakDb: -18, rmsDb: -24 },
		]}
	>
		<LcdMeterChannel index={1}>
			<LcdMeterLabel>Out</LcdMeterLabel>
			<LcdMeterTrack>
				<LcdMeterBar measure="rms" />
			</LcdMeterTrack>
			<LcdMeterValue measure="rms" />
		</LcdMeterChannel>
	</LcdMeter>
</LcdDisplay>
