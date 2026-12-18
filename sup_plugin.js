// =============================================================================
// CONFIGURATION & METADATA
// =============================================================================

function getManifest() {
    return JSON.stringify({
        "id": "sup",
        "name": "SUP",
        "version": "1.0.4",
        "baseUrl": "https://supjav.xxx",
        "referrer": "https://supjav.xxx/",
        "iconUrl": "https://supjav.xxx/assets/favicon-180.png?v=2",
        "isEnabled": true,
        "isAdult": true,
        "type": "MOVIE",
        "layoutType": "HORIZONTAL",
        "subtitleCat": true
    });
}

function getHomeSections() {
    return JSON.stringify([
        { slug: 'new-releases', title: 'Mới Cập Nhật', type: 'Horizontal', path: '' },
        { slug: 'popular?sort=day', title: 'Hot Ngày', type: 'Horizontal', path: '' },
        { slug: 'popular?sort=week', title: 'Hot Tuần', type: 'Horizontal', path: '' },
        { slug: 'popular?sort=month', title: 'Hot Tháng', type: 'Horizontal', path: '' },
        { slug: 'category/english-subtitle', title: 'Eng Sub', type: 'Horizontal', path: '' },
        { slug: 'category/uncensored-leaked', title: 'Uncensored', type: 'Horizontal', path: '' },
        { slug: 'genre', title: 'Thể Loại', type: 'Grid', path: '' }
    ]);
}

function getPrimaryCategories() {
    return JSON.stringify([
        { name: 'Mới cập nhật', slug: 'new-releases' },
        { name: 'Hot ngày', slug: 'popular?sort=day' },
        { name: 'Hot tuần', slug: 'popular?sort=week' },
        { name: 'Hot tháng', slug: 'popular?sort=month' },
        { name: 'Eng Sub', slug: 'category/english-subtitle' },
        { name: 'Uncensored', slug: 'category/uncensored-leaked' },
        { name: 'Chinese AV', slug: 'category/chinese-av' },
        { name: 'Diễn viên', slug: 'cast' },
        { name: 'Thể loại', slug: 'genre' },
        { name: 'Nhà sản xuất', slug: 'maker' }
    ]);
}

function getFilterConfig() {
    return JSON.stringify({
        sort: [
            { name: 'Mới nhất', value: 'new' },
            { name: 'Hôm nay', value: 'day' },
            { name: 'Tuần này', value: 'week' },
            { name: 'Tháng này', value: 'month' }
        ],
        category: [
            { name: "Mới cập nhật", value: "new-releases" },
            { name: "Hot ngày", value: "popular?sort=day" },
            { name: "Hot tuần", value: "popular?sort=week" },
            { name: "Hot tháng", value: "popular?sort=month" },
            { name: "Eng Sub", value: "category/english-subtitle" },
            { name: "Uncensored", value: "category/uncensored-leaked" },
            { name: "Chinese AV", value: "category/chinese-av" },
            { name: "Diễn viên", value: "cast" },
            { name: "Tất cả thể loại", value: "genre" },
            { name: "Nhà sản xuất", value: "maker" }
        ]
    });
}

// =============================================================================
// URL GENERATION
// =============================================================================

function getUrlList(slug, filtersJson) {
    var filters = {};
    try { filters = JSON.parse(filtersJson || "{}"); } catch (e) { filters = {}; }
    var page = parseInt(filters.page, 10) || 1;
    var baseUrl = "https://supjav.xxx";

    var path = String(slug || "new-releases").trim();
    if (path.indexOf("http") === 0) path = path.replace(/^https?:\/\/[^\/]+/i, "");
    path = path.replace(/^\/+/, "");

    var url = baseUrl + "/" + path;
    if (filters.sort && filters.sort !== "new" && url.indexOf("sort=") === -1) {
        url += (url.indexOf("?") !== -1 ? "&" : "?") + "sort=" + encodeURIComponent(filters.sort);
    }
    url += (url.indexOf("?") !== -1 ? "&" : "?") + "page=" + page;
    return url;
}

function getUrlSearch(keyword, filtersJson) {
    var filters = {};
    try { filters = JSON.parse(filtersJson || "{}"); } catch (e) { filters = {}; }
    var page = parseInt(filters.page, 10) || 1;
    return "https://supjav.xxx/search?s=" + encodeURIComponent(String(keyword || "").trim()) + "&page=" + page;
}

function getUrlDetail(slug) {
    if (!slug) return "https://supjav.xxx/";
    var cleanSlug = String(slug).trim().split("#")[0];
    if (cleanSlug.indexOf("http") === 0) return cleanSlug;
    cleanSlug = cleanSlug.replace(/^https?:\/\/[^\/]+/i, "").replace(/^\/+/, "");
    if (/^\d+$/.test(cleanSlug)) return "https://supjav.xxx/" + cleanSlug + ".html";
    return "https://supjav.xxx/" + cleanSlug;
}

function getUrlCategories() { return "https://supjav.xxx/genre"; }
function getUrlCountries() { return ""; }
function getUrlYears() { return ""; }

// =============================================================================
// PARSERS & STREAM EXTRACTORS
// =============================================================================

var PluginUtils = {
    cleanText: function (text) {
        if (!text) return "";
        return String(text).replace(/<[^>]*>/g, "")
            .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;/g, "'")
            .replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
            .replace(/\s+/g, " ").trim();
    },
    getMeta: function (html, property) {
        if (!html) return "";
        var r1 = new RegExp('(?:property|name)=["\']' + property + '["\'][^>]*content=(["\'])(.*?)\\1', 'i');
        var r2 = new RegExp('content=(["\'])(.*?)\\1[^>]*(?:property|name)=["\']' + property + '["\']', 'i');
        var m = html.match(r1) || html.match(r2);
        return m ? m[2] : "";
    },
    normalizeUrl: function (rawUrl, baseOrigin) {
        var u = String(rawUrl || "").trim();
        if (!u || u.indexOf("javascript:") === 0 || u.indexOf("about:blank") === 0) return "";
        if (u.indexOf("data:") === 0 || u.indexOf("blob:") === 0) return "";
        if (u.indexOf("http://") === 0 || u.indexOf("https://") === 0) return u;
        if (u.indexOf("//") === 0) return "https:" + u;
        var origin = baseOrigin || "https://supjav.xxx";
        return u.indexOf("/") === 0 ? origin + u : origin + "/" + u;
    },
    toExactPathSlug: function (rawUrl) {
        var u = String(rawUrl || "").trim().split("#")[0].split("?")[0];
        return u.replace(/^https?:\/\/[^\/]+/i, "").replace(/^\/+/, "");
    },
    extractPosterFromTag: function (htmlSnippet, baseOrigin) {
        var imgTags = String(htmlSnippet || "").match(/<img\b[^>]*>/gi) || [];
        for (var i = 0; i < imgTags.length; i++) {
            var tag = imgTags[i];
            var dataSrc = tag.match(/\bdata-src=["']([^"']+)["']/i);
            var src = tag.match(/\bsrc=["']([^"']+)["']/i);
            var raw = (dataSrc && dataSrc[1] && dataSrc[1].indexOf("data:") !== 0)
                ? dataSrc[1]
                : ((src && src[1] && src[1].indexOf("data:") !== 0) ? src[1] : "");
            var url = PluginUtils.normalizeUrl(raw, baseOrigin);
            if (!url || url.indexOf("placeholder.svg") !== -1 || url.indexOf("logo") !== -1) continue;
            return url;
        }
        return "";
    },
    parseCardsFromHtml: function (html, excludeId) {
        var src = String(html || "");
        var movies = [];
        var seen = {};
        var baseOrigin = "https://supjav.xxx";
        var exId = String(excludeId || "").replace(/\.html$/i, "").trim();

        var parts = src.split('<div class="post">');
        if (parts.length > 1) {
            for (var i = 1; i < parts.length; i++) {
                var card = parts[i];
                var hrefMatch = card.match(/href=["']([^"']*\/(\d+)\.html)["']/i);
                if (!hrefMatch) continue;
                var id = hrefMatch[2];
                if ((exId && id === exId) || seen[id]) continue;
                seen[id] = true;

                var titleMatch = card.match(/<a[^>]*class=["'][^"']*\bimg\b[^"']*["'][^>]*title=["']([^"']+)["']/i) ||
                                 card.match(/<h3[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i) ||
                                 card.match(/\balt=["']([^"']+)["']/i);
                var title = titleMatch ? PluginUtils.cleanText(titleMatch[1]) : id;
                var poster = PluginUtils.extractPosterFromTag(card, baseOrigin);
                var metaMatch = card.match(/<div class=["']meta["']>([\s\S]*?)<\/div>/i);
                var metaText = metaMatch ? PluginUtils.cleanText(metaMatch[1]) : "";
                var dateMatch = metaText.match(/(\d{4}\/\d{2}\/\d{2})/);
                var codeMatch = title.match(/\b([A-Z]{2,6}-\d{2,5}(?:-[A-Z0-9]+)?)\b/i);

                movies.push({
                    id: id,
                    slug: id + ".html",
                    title: title,
                    posterUrl: poster,
                    thumbUrl: poster,
                    backdropUrl: poster,
                    description: metaText,
                    year: dateMatch ? parseInt(dateMatch[1].substring(0, 4), 10) : 0,
                    quality: "HD",
                    episode_current: dateMatch ? dateMatch[1] : "Full",
                    lang: codeMatch ? codeMatch[1].toUpperCase() : "HD"
                });
            }
        }
        return movies;
    },
    extractSuggestedMovies: function (html, currentId) {
        var marker = String(html || "").match(/You May Also Like[\s\S]*?<div class=["']posts[^"']*["']>([\s\S]*)/i);
        return (marker && marker[1]) ? PluginUtils.parseCardsFromHtml(marker[1], currentId).slice(0, 12) : [];
    },
    extractPlayUrls: function (html) {
        var src = String(html || "").replace(/\\\//g, "/");
        var list = [];
        var seen = {};
        var push = function (raw, name) {
            var u = PluginUtils.normalizeUrl(String(raw || "").trim(), "https://supjav.xxx");
            if (!u || seen[u]) return;
            seen[u] = true;
            list.push({ id: u, name: name || ("VIP #" + (list.length + 1)) });
        };

        var dataLinkRegex = /<a\b[^>]*data-link=["']([^"']*\/play\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        var m;
        while ((m = dataLinkRegex.exec(src)) !== null) {
            push(m[1], PluginUtils.cleanText(m[2]));
        }

        var embedMatch = src.match(/"embedUrl"\s*:\s*"([^"]+)"/i);
        if (embedMatch) push(embedMatch[1], "VIP #1");

        var rawPlayRegex = /https?:\/\/supjav\.xxx\/play\/\d+\/\d+/gi;
        var rm;
        while ((rm = rawPlayRegex.exec(src)) !== null) {
            push(rm[0], "VIP #" + (list.length + 1));
        }

        return list;
    }
};

function parseListResponse(html) {
    try {
        var src = String(html || "");
        var movies = PluginUtils.parseCardsFromHtml(src, "");
        var currentPage = 1;
        var totalPages = 1;
        var active = src.match(/class=["'][^"']*(?:active|current)[^"']*["'][^>]*>(\d+)<\/(?:span|a|li)>/i);
        if (active) currentPage = parseInt(active[1], 10) || 1;
        var pages = src.match(/[?&]page=(\d+)/g) || [];
        for (var i = 0; i < pages.length; i++) {
            var n = parseInt(pages[i].replace(/\D+/g, ""), 10);
            if (n > totalPages) totalPages = n;
        }
        return JSON.stringify({
            items: movies,
            pagination: {
                currentPage: currentPage,
                totalPages: Math.max(totalPages, currentPage),
                totalItems: movies.length,
                itemsPerPage: 20
            }
        });
    } catch (e) {
        return JSON.stringify({ items: [], pagination: { currentPage: 1, totalPages: 1, totalItems: 0, itemsPerPage: 20 } });
    }
}

function parseSearchResponse(html) { return parseListResponse(html); }

function parseMovieDetail(htmlContent, pageUrl) {
    try {
        var html = String(htmlContent || "");
        var title = PluginUtils.getMeta(html, "og:title").replace(/\s*-\s*SupJav\s*$/i, "") || "";
        var thumb = PluginUtils.normalizeUrl(PluginUtils.getMeta(html, "og:image") || "", "https://supjav.xxx");

        var id = "";
        var mPage = String(pageUrl || "").match(/\/(\d+)\.html(?:[?#].*)?$/i);
        if (mPage) id = mPage[1];
        if (!id) {
            var mCanon = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
            if (mCanon) {
                var mC = mCanon[1].match(/\/(\d+)\.html(?:[?#].*)?$/i);
                if (mC) id = mC[1];
            }
        }

        var descMatch = html.match(/<div class=["']post-content["']>([\s\S]*?)<\/div>/i);
        var desc = descMatch ? PluginUtils.cleanText(descMatch[1]) : PluginUtils.cleanText(PluginUtils.getMeta(html, "og:description"));
        var yearMatch = desc.match(/released on\s+(\d{4})/i) || html.match(/"uploadDate"\s*:\s*"(\d{4})-/i);
        var year = yearMatch ? parseInt(yearMatch[1], 10) : 0;

        var actorTags = [], actorPlain = [], seenActors = {};
        var actorRegex = /<a\b[^>]*href=["']([^"']*\/actor\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        var match;
        while ((match = actorRegex.exec(html)) !== null) {
            var aName = PluginUtils.cleanText(match[2]);
            var aSlug = PluginUtils.toExactPathSlug(match[1]);
            if (!aName || !aSlug || seenActors[aName.toLowerCase()]) continue;
            seenActors[aName.toLowerCase()] = true;
            actorPlain.push(aName);
            actorTags.push("[" + aName + "](" + aSlug + ")");
        }

        var catTags = [], seenCats = {};
        var catRegex = /<p class=["']cat["']>[\s\S]*?<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        while ((match = catRegex.exec(html)) !== null) {
            var cName = PluginUtils.cleanText(match[2]);
            var cSlug = PluginUtils.toExactPathSlug(match[1]);
            if (!cName || !cSlug || seenCats[cName.toLowerCase()]) continue;
            seenCats[cName.toLowerCase()] = true;
            catTags.push("[" + cName + "](" + cSlug + ")");
        }

        var combinedTags = catTags.length > 0 ? [catTags[0]].concat(actorTags, catTags.slice(1)) : actorTags;
        var dirMatch = html.match(/<span>Maker\s*:\s*<\/span>\s*<a[^>]*>([^<]+)<\/a>/i);
        var director = dirMatch ? PluginUtils.cleanText(dirMatch[1]) : "";

        var playServers = PluginUtils.extractPlayUrls(html);
        var episodes = playServers.length > 0
            ? playServers.map(function (s, idx) { return { id: s.id, name: s.name, slug: "server-" + (idx + 1) }; })
            : [{ id: "", name: "Full", slug: "full" }];

        var suggested = PluginUtils.extractSuggestedMovies(html, id);
        var cleanDesc = desc;
        if (actorPlain.length > 0 && cleanDesc.toLowerCase().indexOf(actorPlain.join(", ").toLowerCase()) === -1) {
            cleanDesc = "Diễn viên: " + actorPlain.join(", ") + (cleanDesc ? "\n" + cleanDesc : "");
        }

        return JSON.stringify({
            id: id,
            title: PluginUtils.cleanText(title) || id,
            posterUrl: thumb,
            backdropUrl: thumb,
            description: cleanDesc,
            year: year,
            rating: 0,
            quality: "HD",
            servers: [{ name: "Web Player", episodes: episodes }],
            related: suggested,
            recommendations: suggested,
            similar: suggested,
            episode_current: "Full",
            lang: "HD",
            category: combinedTags.join(", "),
            country: "Japan",
            director: director,
            casts: actorPlain.join(", ")
        });
    } catch (e) {
        return "null";
    }
}

function parseDetailResponse(htmlContent, pageUrl) {
    var html = String(htmlContent || "");
    var currentUrl = String(pageUrl || "").trim();

    if (currentUrl.indexOf("/play/") !== -1) {
        return JSON.stringify({
            url: PluginUtils.normalizeUrl(currentUrl, "https://supjav.xxx"),
            isEmbed: true,
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Referer": "https://supjav.xxx/",
                "Origin": "https://supjav.xxx"
            },
            subtitles: []
        });
    }

    var playServers = PluginUtils.extractPlayUrls(html);
    var playUrl = playServers.length > 0 ? playServers[0].id : "";

    return JSON.stringify({
        url: playUrl,
        isEmbed: true,
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Referer": currentUrl || "https://supjav.xxx/",
            "Origin": "https://supjav.xxx"
        },
        subtitles: []
    });
}

function parseCategoriesResponse(html) {
    try {
        var src = String(html || "");
        var categories = [], seen = {};
        var regex = /<a[^>]+href=["']([^"']*\/(?:category|genre)\/([^"\/?#]+))["'][^>]*>([\s\S]*?)<\/a>/gi;
        var m;
        while ((m = regex.exec(src)) !== null) {
            var slug = PluginUtils.toExactPathSlug(m[1]);
            var name = PluginUtils.cleanText(m[3]).replace(/\d+,\d+|\d+/g, "").trim();
            if (!name || name.length < 2 || seen[slug]) continue;
            seen[slug] = true;
            categories.push({ name: name, slug: slug });
        }
        return JSON.stringify(categories);
    } catch (e) {
        return "[]";
    }
}

function parseCountriesResponse(html) { return "[]"; }
function parseYearsResponse(html) { return "[]"; }
```[cite: 1, 2, 3]
