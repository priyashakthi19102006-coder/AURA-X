export default function SearchBar({
    placeholder = "Search...",
    value = "",
    onChange = () => {}
}) {
    return (
        <input
            type="text"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="
                w-full
                bg-slate-900/80
                text-white
                rounded-xl
                p-4
                border
                border-white/10
                shadow-lg
                shadow-slate-950/20
                transition
                focus:outline-none
                focus:border-cyan-300/60
                focus:ring-2
                focus:ring-cyan-300/15
                placeholder:text-slate-500
            "
        />
    );
}
