export namespace main {
	
	export class BitEntry {
	    addr: string;
	    value: boolean;
	
	    static createFrom(source: any = {}) {
	        return new BitEntry(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.addr = source["addr"];
	        this.value = source["value"];
	    }
	}
	export class HealthResponse {
	    plc_status: string;
	    connected: boolean;
	
	    static createFrom(source: any = {}) {
	        return new HealthResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.plc_status = source["plc_status"];
	        this.connected = source["connected"];
	    }
	}
	export class InfoResponse {
	    version: string;
	    gomcprotocol_version: string;
	    host: string;
	    port: number;
	    frame: string;
	    transport: string;
	    mode: string;
	    listen_addrs: string[];
	    readonly: boolean;
	    enable_remote: boolean;
	
	    static createFrom(source: any = {}) {
	        return new InfoResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.version = source["version"];
	        this.gomcprotocol_version = source["gomcprotocol_version"];
	        this.host = source["host"];
	        this.port = source["port"];
	        this.frame = source["frame"];
	        this.transport = source["transport"];
	        this.mode = source["mode"];
	        this.listen_addrs = source["listen_addrs"];
	        this.readonly = source["readonly"];
	        this.enable_remote = source["enable_remote"];
	    }
	}
	export class MetricsResponse {
	    client_request_count: number;
	    busy_count: number;
	    client_avg_latency_ms: number;
	    client_recent_avg_latency_ms: number;
	    queue_length: number;
	    request_count: number;
	    reconnect_count: number;
	    timeout_count: number;
	    plc_error_count: number;
	    avg_latency_ms: number;
	    recent_avg_latency_ms: number;
	
	    static createFrom(source: any = {}) {
	        return new MetricsResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.client_request_count = source["client_request_count"];
	        this.busy_count = source["busy_count"];
	        this.client_avg_latency_ms = source["client_avg_latency_ms"];
	        this.client_recent_avg_latency_ms = source["client_recent_avg_latency_ms"];
	        this.queue_length = source["queue_length"];
	        this.request_count = source["request_count"];
	        this.reconnect_count = source["reconnect_count"];
	        this.timeout_count = source["timeout_count"];
	        this.plc_error_count = source["plc_error_count"];
	        this.avg_latency_ms = source["avg_latency_ms"];
	        this.recent_avg_latency_ms = source["recent_avg_latency_ms"];
	    }
	}
	export class OkResponse {
	    ok: boolean;
	
	    static createFrom(source: any = {}) {
	        return new OkResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ok = source["ok"];
	    }
	}
	export class RandomReadRequest {
	    words: string[];
	    dwords: string[];
	
	    static createFrom(source: any = {}) {
	        return new RandomReadRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.words = source["words"];
	        this.dwords = source["dwords"];
	    }
	}
	export class RandomReadResponse {
	    words: number[];
	    dwords: number[];
	
	    static createFrom(source: any = {}) {
	        return new RandomReadResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.words = source["words"];
	        this.dwords = source["dwords"];
	    }
	}
	export class WordEntry {
	    addr: string;
	    value: number;
	
	    static createFrom(source: any = {}) {
	        return new WordEntry(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.addr = source["addr"];
	        this.value = source["value"];
	    }
	}
	export class RandomWriteRequest {
	    words?: WordEntry[];
	    dwords?: WordEntry[];
	    bits?: BitEntry[];
	
	    static createFrom(source: any = {}) {
	        return new RandomWriteRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.words = this.convertValues(source["words"], WordEntry);
	        this.dwords = this.convertValues(source["dwords"], WordEntry);
	        this.bits = this.convertValues(source["bits"], BitEntry);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class ReadResponse {
	    values: any[];
	
	    static createFrom(source: any = {}) {
	        return new ReadResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.values = source["values"];
	    }
	}
	export class VersionResponse {
	    version: string;
	
	    static createFrom(source: any = {}) {
	        return new VersionResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.version = source["version"];
	    }
	}

}

